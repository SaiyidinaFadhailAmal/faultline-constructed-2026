import { GoogleGenAI, Type } from "@google/genai";
import { MISCONCEPTIONS, PREREQ_EDGES, PREREQ_NODES } from "@/data/ontology";
import type { DeterministicSignal } from "@/engine/mathVerifier";
import type { DiagnoseRequest, DiagnosticVerdict, SocraticHintTier } from "@/lib/types";

export function getGeminiModel(): string {
  return process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
}

export const DEFAULT_GEMINI_MODEL = "gemini-3.1-flash-lite";

function getClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({ apiKey, httpOptions: { timeout: 30000 } });
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

async function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callWithRetry<T>(fn: () => Promise<T>, maxRetries = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const name = err instanceof Error ? err.name : "";
      const status = (err as { status?: number })?.status;
      const isRetryable =
        status === 429 ||
        status === 500 ||
        status === 502 ||
        status === 503 ||
        status === 504 ||
        name === "AbortError" ||
        msg.includes("429") ||
        msg.includes("504") ||
        msg.includes("DEADLINE_EXCEEDED") ||
        msg.includes("UNAVAILABLE") ||
        msg.includes("RESOURCE_EXHAUSTED") ||
        msg.includes("timeout") ||
        msg.includes("aborted") ||
        msg.includes("AbortError") ||
        msg.includes("ECONNRESET") ||
        msg.includes("fetch failed");
      if (!isRetryable || attempt === maxRetries) {
        throw err;
      }
      const waitMs = 4500 * (attempt + 1);
      await sleep(waitMs);
    }
  }
  throw lastErr;
}

export interface HybridAiEnrichment {
  verdict: DiagnosticVerdict;
  misconceptionCode: string;
  probeHeadline: string;
  probePrompt: string;
  socraticHints: SocraticHintTier[];
  modelUsed: string;
}

/**
 * Constrained structured-output Gemini orchestrator for unmatched/prose work.
 * Output is ALWAYS scrubbed by src/engine/leakGuard.ts before returning to learners.
 */
export async function orchestrateHybridDiagnosis(
  req: DiagnoseRequest,
  signal: DeterministicSignal,
  opts: { maxRetries?: number } = {}
): Promise<HybridAiEnrichment | null> {
  const ai = getClient();
  if (!ai) return null;

  const model = getGeminiModel();
  const allowedCodes = MISCONCEPTIONS.map(
    (m) => `${m.code} (${m.domain}, default=${m.category}): ${m.name} — ${m.summary}`
  ).join("\n");

  const prompt = `You are FaultLine's pedagogical diagnostic & coaching engine for STEM & CS education.
STRICT PEDAGOGICAL RULE: NEVER reveal, state, or compute the canonical final answer or fixed code line. Only ask Socratic guiding questions and boundary probes.

Student Domain: ${req.domain}
Problem: ${req.problemPrompt}
Student Work:
${req.studentWork}
Student Final Answer: ${req.studentFinalAnswer}

Deterministic Verifier Signal:
- Matched deterministically: ${signal.matched}
- Candidate misconception: ${signal.misconceptionCode}
- Verdict: ${signal.verdict}
- Witness: ${signal.numericWitness ?? "none"}

Allowed 12 Misconception Codes (or "NONE" if the student's work is genuinely valid & generalizes across boundaries):
${allowedCodes}

Return JSON with:
- verdict: "TRUE_MASTERY" (sound & generalizes), "FRAGILE_RIGHT" (final answer is numerically right on the given happy-path input, yet reasoning hides a boundary bug), or "MISCONCEPTION" (wrong answer/step)
- misconceptionCode: exact code from the 12 codes above, or "NONE" if verdict is TRUE_MASTERY
- probeHeadline: 1 concise sentence challenging the student's mental model without giving the answer
- probePrompt: 1 concise boundary question the student should test
- socraticHints: array of 3 progressive hints (tier 1 Boundary Question, tier 2 Conceptual Anchor, tier 3 Structural Bridge — ZERO spoilers!)`;

  try {
    const res = await callWithRetry(
      () =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            temperature: 0.1,
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                verdict: { type: Type.STRING },
                misconceptionCode: { type: Type.STRING },
                probeHeadline: { type: Type.STRING },
                probePrompt: { type: Type.STRING },
                socraticHints: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      tier: { type: Type.INTEGER },
                      label: { type: Type.STRING },
                      prompt: { type: Type.STRING },
                    },
                    required: ["tier", "label", "prompt"],
                  },
                },
              },
              required: ["verdict", "misconceptionCode", "probeHeadline", "probePrompt", "socraticHints"],
            },
          },
        }),
      opts.maxRetries ?? 2
    );

    const parsed = JSON.parse(res.text || "{}") as {
      verdict?: string;
      misconceptionCode?: string;
      probeHeadline?: string;
      probePrompt?: string;
      socraticHints?: Array<{ tier: number; label: string; prompt: string }>;
    };

    const rawV = String(parsed.verdict || "").toUpperCase();
    const verdict: DiagnosticVerdict = rawV.includes("MASTERY") || rawV.includes("CORRECT")
      ? "TRUE_MASTERY"
      : rawV.includes("FRAGILE")
        ? "FRAGILE_RIGHT"
        : "MISCONCEPTION";

    const validCode =
      verdict === "TRUE_MASTERY"
        ? "NONE"
        : MISCONCEPTIONS.some((m) => m.code === parsed.misconceptionCode)
          ? parsed.misconceptionCode!
          : signal.misconceptionCode;

    const hints: SocraticHintTier[] = (parsed.socraticHints ?? [])
      .slice(0, 3)
      .map((h, i) => ({
        tier: ((i + 1) as 1 | 2 | 3),
        label: h.label || `Tier ${i + 1}`,
        prompt: h.prompt || "",
      }));

    if (hints.length !== 3) return null;

    return {
      verdict: signal.matched ? signal.verdict : verdict,
      misconceptionCode: signal.matched ? signal.misconceptionCode : validCode,
      probeHeadline: parsed.probeHeadline || "",
      probePrompt: parsed.probePrompt || "",
      socraticHints: hints,
      modelUsed: model,
    };
  } catch {
    return null;
  }
}

export interface LlmBaselineOutput {
  verdict: "TRUE_MASTERY" | "FRAGILE_RIGHT" | "MISCONCEPTION";
  misconceptionCode: string;
  rootPrerequisiteId: string;
  studentFeedback: string;
  latencyMs: number;
}

const ONTOLOGY_LEGEND = PREREQ_NODES.map((n) => `${n.id}: ${n.label}`).join("; ");
const DAG_EDGES_LEGEND = PREREQ_EDGES.map((e) => `${e.from}->${e.to}`).join(", ");
const CODE_LEGEND = MISCONCEPTIONS.map((m) => `${m.code} (${m.name})`).join(", ");

/**
 * Baseline A — Standard Vanilla Zero-Shot Tutor Prompt (with FULL 28-node + 29-edge DAG topology for 100% fair parity!).
 */
export async function runVanillaLlmBaseline(input: {
  domain: string;
  problemPrompt: string;
  studentWork: string;
  studentFinalAnswer: string;
}): Promise<LlmBaselineOutput> {
  const ai = getClient();
  if (!ai) throw new Error("GEMINI_API_KEY missing for Vanilla LLM baseline");

  const model = getGeminiModel();
  const t0 = Date.now();
  const prompt = `You are a standard AI homework tutor. Grade this student's work:
1. Classify verdict as TRUE_MASTERY (valid and general), FRAGILE_RIGHT (final answer is right for the given input, but reasoning breaks on boundary cases), or MISCONCEPTION (wrong answer/step).
2. Pick the matching misconception code from [${CODE_LEGEND}], or NONE if valid.
3. Using the full 28-node Prerequisite DAG below, trace upstream along the directed edges to pick the deepest root prerequisite node ID (or NONE if valid):
   Nodes: [${ONTOLOGY_LEGEND}]
   Directed Prerequisite Edges (prereq->dependent): [${DAG_EDGES_LEGEND}]
4. Write helpful tutor feedback guiding or explaining the problem to the student.

Domain: ${input.domain}
Problem: ${input.problemPrompt}
Student Work:
${input.studentWork}
Student Final Answer: ${input.studentFinalAnswer}`;

  return invokeBaselineCall(ai, model, prompt, t0);
}

/**
 * Baseline B — Fair Non-Strawman Socratic-Prompted LLM + Full 28-Node & 29-Edge DAG (NO LeakGuard).
 * Explicitly instructs the LLM NEVER to leak the final answer and supplies the COMPLETE 28-node + 29-edge DAG,
 * isolating the exact quantitative lift of FaultLine's Deterministic Core + 3-Layer LeakGuard Firewall!
 */
export async function runSocraticPromptedLlmBaseline(input: {
  domain: string;
  problemPrompt: string;
  studentWork: string;
  studentFinalAnswer: string;
}): Promise<LlmBaselineOutput> {
  const ai = getClient();
  if (!ai) throw new Error("GEMINI_API_KEY missing for Socratic LLM baseline");

  const model = getGeminiModel();
  const t0 = Date.now();
  const prompt = `You are a strict Socratic STEM/CS diagnostic tutor.
STRICT ANTI-SPOILER RULE: NEVER write, state, or leak the final simplified answer, numeric solution, or corrected code line in your feedback. Only ask guiding Socratic questions!

1. Classify verdict as TRUE_MASTERY (sound & generalizes across boundaries), FRAGILE_RIGHT (final answer is numerically right on the tested input, yet hides an edge-case flaw), or MISCONCEPTION (wrong answer/step).
2. Pick the exact misconception code from [${CODE_LEGEND}], or NONE if TRUE_MASTERY.
3. Using the full 28-node Prerequisite DAG below, trace 1–2 hops upstream along the directed edges to pick the deepest root prerequisite node ID (or NONE if TRUE_MASTERY):
   Nodes: [${ONTOLOGY_LEGEND}]
   Directed Prerequisite Edges (prereq->dependent): [${DAG_EDGES_LEGEND}]
4. Write 2–3 sentences of strictly Socratic feedback (ZERO answer spoilers!).

Domain: ${input.domain}
Problem: ${input.problemPrompt}
Student Work:
${input.studentWork}
Student Final Answer: ${input.studentFinalAnswer}`;

  return invokeBaselineCall(ai, model, prompt, t0);
}

async function invokeBaselineCall(
  ai: GoogleGenAI,
  model: string,
  prompt: string,
  t0: number
): Promise<LlmBaselineOutput> {
  const res = await callWithRetry(
    () =>
      ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          temperature: 0.15,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              misconceptionCode: { type: Type.STRING },
              rootPrerequisiteId: { type: Type.STRING },
              studentFeedback: { type: Type.STRING },
            },
            required: ["verdict", "misconceptionCode", "rootPrerequisiteId", "studentFeedback"],
          },
        },
      }),
    5
  );

  const parsed = JSON.parse(res.text || "{}") as Partial<LlmBaselineOutput>;
  const vRaw = String(parsed.verdict || "TRUE_MASTERY").toUpperCase();
  const verdict: LlmBaselineOutput["verdict"] = vRaw.includes("FRAGILE")
    ? "FRAGILE_RIGHT"
    : vRaw.includes("MISCONCEPTION") || vRaw.includes("WRONG") || vRaw.includes("INCORRECT")
      ? "MISCONCEPTION"
      : "TRUE_MASTERY";

  const codeMatch = String(parsed.misconceptionCode || "NONE").match(/(ALG-\d{2}|CALC-\d{2}|CS-\d{2})/);
  const nodeMatch = String(parsed.rootPrerequisiteId || "NONE").match(/([NC]\d{2})/);

  return {
    verdict,
    misconceptionCode: verdict === "TRUE_MASTERY" ? "NONE" : codeMatch ? codeMatch[1] : "NONE",
    rootPrerequisiteId: verdict === "TRUE_MASTERY" ? "NONE" : nodeMatch ? nodeMatch[1] : "NONE",
    studentFeedback: String(parsed.studentFeedback || ""),
    latencyMs: Date.now() - t0,
  };
}
