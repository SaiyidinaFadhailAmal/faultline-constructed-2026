import { compareMathExpressions, normalizeMathExpr } from "@/engine/mathVerifier";
import type { LeakAuditTelemetry, SocraticHintTier } from "@/lib/types";

function normalizeTokenText(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/−|–|—/g, "-")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/≥/g, ">=")
    .replace(/≤/g, "<=")
    .replace(/≠/g, "!=")
    .replace(/\s+/g, " ")
    .trim();
}

function compactNoSpaces(raw: string): string {
  return normalizeTokenText(raw).replace(/\s+/g, "");
}

/**
 * Extracts mathematical expression candidates from prose (after `=`, inside backticks, or standalone algebraic terms)
 * so Layer 1 can run symbolic/numeric equivalence against protected target answers.
 */
function extractMathCandidates(text: string): string[] {
  const candidates = new Set<string>();
  const backtickMatches = text.match(/`([^`]+)`/g) ?? [];
  for (const m of backtickMatches) {
    candidates.add(m.slice(1, -1).trim());
  }
  const eqMatches = text.match(/(?:=|equals|is)\s*([0-9a-zA-Z|()^²³+\-−*/.\s]{2,28})/gi) ?? [];
  for (const m of eqMatches) {
    const rhs = m.replace(/^(?:=|equals|is)\s*/i, "").replace(/[.,;:?!]+$/, "").trim();
    if (rhs.length >= 2) candidates.add(rhs);
  }
  const absMatches = text.match(/\|[a-zA-Z0-9+\-−\s]{1,12}\|/g) ?? [];
  for (const m of absMatches) candidates.add(m.trim());
  return Array.from(candidates);
}

/**
 * Deterministic 2-layer answer-leak detector:
 * - Layer 1: Symbolic / 5-point numerical equivalence via mathjs
 * - Layer 2: Normalized canonical string / code patch / explicit numeric reveal detection
 */
export function detectAnswerLeak(text: string, protectedAnswers: string[]): boolean {
  const normText = normalizeTokenText(text);
  const compactText = compactNoSpaces(text);
  const candidates = extractMathCandidates(text);

  for (const rawTarget of protectedAnswers) {
    const normTarget = normalizeTokenText(rawTarget);
    const compactTarget = compactNoSpaces(rawTarget);
    if (!compactTarget) continue;

    // Layer 2: Normalized token & compact substring check
    if (compactTarget.length >= 3 && compactText.includes(compactTarget)) {
      return true;
    }
    if (normTarget.length >= 3 && normText.includes(normTarget)) {
      return true;
    }
    // Single-number/short answer guard (e.g. "4" or "3") only when explicitly framed as the answer
    if (compactTarget.length <= 2) {
      const escaped = compactTarget.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const explicitReveal = new RegExp(
        `\\b(answer|result|limit|equals|length|output|is)\\s*(is|=|===)?\\s*${escaped}\\b`,
        "i"
      );
      if (explicitReveal.test(normText)) return true;
    }

    // Layer 1: Symbolic/numeric equivalence check via mathjs on extracted candidates
    // Works on BOTH compact ("x^2+6*x+9") and spaced algebraic expressions ("a^2 + 10a + 25", "-x + 4")!
    const mathTarget = normalizeMathExpr(rawTarget);
    const isCodeOrProseTarget =
      /[=<>!;,:]/.test(mathTarget) ||
      /\b(is|equals|length|prints|outputs|undefined|omit|remove|for|if|let|const|range|len|hole|at|lim|increasing|decreasing)\b/i.test(
        mathTarget
      );
    if (/[a-z]/i.test(mathTarget) && !isCodeOrProseTarget) {
      for (const cand of candidates) {
        const eq = compareMathExpressions(cand, mathTarget);
        if (eq.comparable && eq.equivalentEverywhere) {
          return true;
        }
      }
    }
  }

  return false;
}

const SAFE_FALLBACK_HINTS: Record<1 | 2 | 3, SocraticHintTier> = {
  1: {
    tier: 1,
    label: "Boundary Check",
    prompt: "Test your rule on an edge input (negative, zero, or excluded denominator) before assuming it holds universally.",
  },
  2: {
    tier: 2,
    label: "Root Principle",
    prompt: "Inspect the highlighted upstream node in the Prerequisite DAG—what constraint did your step omit?",
  },
  3: {
    tier: 3,
    label: "Visual Falsification",
    prompt: "Use the Counterexample Lab slider to observe the exact input where your mental model diverges from reality.",
  },
};

/**
 * Layer 3 Firewall: Audits every Socratic hint tier against protected answers.
 * Any hint that leaks the canonical answer is blocked and rewritten to a verified zero-leak fallback.
 */
export function auditAndSanitizeHints(
  hints: SocraticHintTier[],
  protectedAnswers: string[],
  fallbackHints?: SocraticHintTier[]
): { sanitizedHints: SocraticHintTier[]; telemetry: LeakAuditTelemetry } {
  let checksRun = 0;
  let blockedLeaks = 0;

  const sanitizedHints = hints.map((hint) => {
    checksRun++;
    if (!detectAnswerLeak(hint.prompt, protectedAnswers)) {
      return hint;
    }

    blockedLeaks++;
    const customFallback = fallbackHints?.find((f) => f.tier === hint.tier);
    if (customFallback && !detectAnswerLeak(customFallback.prompt, protectedAnswers)) {
      return customFallback;
    }
    return SAFE_FALLBACK_HINTS[hint.tier];
  });

  return {
    sanitizedHints,
    telemetry: {
      checksRun,
      blockedLeaks,
      finalStatus: blockedLeaks > 0 ? "REWRITTEN_ZERO_LEAK" : "VERIFIED_ZERO_LEAK",
      canonicalAnswerProtected: true,
    },
  };
}
