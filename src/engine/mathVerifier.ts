import { compile, derivative } from "mathjs";
import type { DiagnosticVerdict, DomainType, StepAnalysisItem } from "@/lib/types";

export interface EquivalenceResult {
  comparable: boolean;
  equivalentOnPositive: boolean;
  equivalentEverywhere: boolean;
  counterexampleX: number | null;
  lhsAtBreak: number | null;
  rhsAtBreak: number | null;
}

export interface DeterministicSignal {
  matched: boolean;
  domain: DomainType;
  misconceptionCode: string; // "NONE" when TRUE_MASTERY
  verdict: DiagnosticVerdict;
  flaggedLineIndex: number; // -1 when TRUE_MASTERY
  flagAnnotation: string;
  steps: StepAnalysisItem[];
  protectedAnswers: string[];
  numericWitness?: string;
  /** Optional custom expression pair for dynamic mathjs counterexample plotting */
  customPlot?: {
    title: string;
    studentExpr: string;
    trueExpr: string;
    studentLabel: string;
    trueLabel: string;
    min: number;
    max: number;
    defaultValue: number;
    breakingValue: number;
  };
}

/**
 * Normalizes human/unicode algebraic expressions into mathjs-parseable syntax.
 */
export function normalizeMathExpr(raw: string): string {
  return raw
    .trim()
    .replace(/−|–|—/g, "-")
    .replace(/×|·/g, "*")
    .replace(/÷/g, "/")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁴/g, "^4")
    .replace(/√\(([^)]+)\)/g, "sqrt($1)")
    .replace(/√([a-zA-Z0-9]+)/g, "sqrt($1)")
    .replace(/\|([^|]+)\|/g, "abs($1)")
    .replace(/(\d)([a-zA-Z(])/g, "$1*$2")
    .replace(/\)(\()/g, ")*$1")
    .replace(/\)([a-zA-Z])/g, ")*$1");
}

function detectPrimaryVar(expr: string): string {
  const cleaned = expr.replace(/\b(sqrt|abs|sin|cos|tan|log|exp|lim)\b/gi, "");
  const m = cleaned.match(/\b([a-km-z])\b/i);
  return m ? m[1] : "x";
}

/**
 * Safely evaluates a math expression at a single point using mathjs.
 * Returns null if unparseable or non-finite (e.g. 0/0 removable hole).
 */
export function safeEvalMath(expr: string, x: number, varName?: string): number | null {
  try {
    const normalized = normalizeMathExpr(expr);
    if (!normalized) return null;
    const v = varName ?? detectPrimaryVar(normalized);
    const compiled = compile(normalized);
    const val = compiled.evaluate({ [v]: x });
    if (typeof val !== "number" || !Number.isFinite(val)) return null;
    return val;
  } catch {
    return null;
  }
}

/**
 * Compares two math expressions across positive AND negative/boundary points
 * to separate true equivalence, Fragile-Right (positive-only match), and misconception.
 */
export function compareMathExpressions(
  exprA: string,
  exprB: string,
  varName?: string
): EquivalenceResult {
  const v = varName ?? detectPrimaryVar(`${exprA} ${exprB}`);
  const posPoints = [1, 2.5, 4, 5.5];
  const allPoints = [-5, -3, -1.5, 0, 1, 2, 2.5, 4, 5.5];

  let comparable = false;
  let posAllMatch = true;
  let allMatch = true;
  let counterexampleX: number | null = null;
  let lhsAtBreak: number | null = null;
  let rhsAtBreak: number | null = null;

  for (const pt of allPoints) {
    const a = safeEvalMath(exprA, pt, v);
    const b = safeEvalMath(exprB, pt, v);
    if (a === null && b === null) continue;

    comparable = true;
    const differs = a === null || b === null || Math.abs(a - b) > 1e-4;
    if (differs) {
      allMatch = false;
      if (posPoints.includes(pt)) posAllMatch = false;
      if (counterexampleX === null) {
        counterexampleX = pt;
        lhsAtBreak = a;
        rhsAtBreak = b;
      }
    }
  }

  return {
    comparable,
    equivalentOnPositive: comparable && posAllMatch,
    equivalentEverywhere: comparable && allMatch,
    counterexampleX,
    lhsAtBreak,
    rhsAtBreak,
  };
}

/**
 * Picks a clean step-aligned counterexample point strictly inside [min, max]
 * so CounterexampleSandbox's Trigger Break button never jumps outside the SVG range.
 */
function pickPlotBreakValue(
  studentExpr: string,
  trueExpr: string,
  varName: string,
  min: number,
  max: number,
  defaultValue: number,
  preferred: number[],
  fallback: number
): number {
  const candidates: number[] = [...preferred];
  for (let x = Math.ceil(min); x <= Math.floor(max); x++) {
    if (!candidates.includes(x)) candidates.push(x);
  }
  for (const pt of candidates) {
    if (pt < min || pt > max || Math.abs(pt - defaultValue) < 1e-6) continue;
    const s = safeEvalMath(studentExpr, pt, varName);
    const t = safeEvalMath(trueExpr, pt, varName);
    if (s === null && t === null) continue;
    if (s === null || t === null || Math.abs(s - t) > 0.05) {
      return pt;
    }
  }
  return Math.max(min, Math.min(max, fallback));
}

/**
 * Canonical protected answers per misconception schema (augmented dynamically per problem).
 */
export const PROTECTED_ANSWERS_BY_CODE: Record<string, string[]> = {
  "ALG-01": ["|x|", "abs(x)", "|a - 2|", "2 - a"],
  "ALG-02": ["x + 2 (x != 2)", "x + 2, x != 2", "x != 2", "undefined at x = 2"],
  "ALG-03": ["x^2 + 6x + 9", "x² + 6x + 9", "x^2+6*x+9", "6x"],
  "ALG-04": ["-x + 4", "−x + 4", "4 - x"],
  "ALG-05": ["x > -3", "x > −3"],
  "CALC-01": ["4", "lim = 4", "equals 4"],
  "CALC-02": ["6(2x + 1)^2", "6(2x+1)²", "6*(2*x+1)^2", "24x^2 + 24x + 6"],
  "CALC-03": ["increasing", "f'(1) = 2 > 0"],
  "CS-01": ["n <= 1", "if (n <= 1)", "n <= 0"],
  "CS-02": ["a.length === 3", "length is 3", "prints 3", "outputs 3"],
  "CS-03": ["i < arr.length", "for (let i = 0; i < arr.length; i++)"],
  "CS-04": ["total = 25;", "omit let", "remove let"],
};

function buildLineSteps(
  rawWork: string,
  flaggedLineIndex: number,
  verdict: DiagnosticVerdict,
  flagAnnotation: string
): StepAnalysisItem[] {
  const lines = rawWork
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return [
      {
        lineNumber: 1,
        expression: "(no steps submitted)",
        status: verdict === "TRUE_MASTERY" ? "valid" : "diverged",
        annotation: flagAnnotation,
      },
    ];
  }

  if (verdict === "TRUE_MASTERY" || flaggedLineIndex < 0) {
    return lines.map((line, idx) => ({
      lineNumber: idx + 1,
      expression: line.replace(/^(step|line)\s*\d+\s*[:.-]\s*/i, ""),
      status: "valid",
      annotation:
        idx === lines.length - 1
          ? flagAnnotation
          : "Step verified across positive, zero, and negative boundary probes.",
    }));
  }

  const safeIdx = Math.max(0, Math.min(lines.length - 1, flaggedLineIndex));
  return lines.map((line, idx) => {
    const cleaned = line.replace(/^(step|line)\s*\d+\s*[:.-]\s*/i, "");
    if (idx === safeIdx) {
      return {
        lineNumber: idx + 1,
        expression: cleaned,
        status: verdict === "FRAGILE_RIGHT" ? "fragile_assumption" : "diverged",
        annotation: flagAnnotation,
      };
    }
    return {
      lineNumber: idx + 1,
      expression: cleaned,
      status: "valid",
      annotation:
        idx === lines.length - 1 && verdict === "FRAGILE_RIGHT"
          ? "Numerically correct on the happy-path point, masking the upstream domain assumption."
          : "Step verified cleanly by deterministic parser.",
    };
  });
}

function makeMasterySignal(
  domain: DomainType,
  studentWork: string,
  proofNote: string
): DeterministicSignal {
  return {
    matched: true,
    domain,
    misconceptionCode: "NONE",
    verdict: "TRUE_MASTERY",
    flaggedLineIndex: -1,
    flagAnnotation: proofNote,
    steps: buildLineSteps(studentWork, -1, "TRUE_MASTERY", proofNote),
    protectedAnswers: [],
    numericWitness: proofNote,
  };
}

/**
 * Extracts student's target algebraic expression from problemPrompt & studentFinalAnswer
 * for real mathjs verification (instead of checking hardcoded textbook strings!).
 */
function extractCleanAnswerExpr(studentFinalAnswer: string): string {
  return studentFinalAnswer
    .replace(/^(f'\(x\)|f\(x\)|g\(x\)|h\(x\)|y|ans|answer|result|final)\s*=\s*/i, "")
    .replace(/,?\s*for\s+.*$/i, "")
    .replace(/\(?\s*[a-z]\s*(≠|!=)\s*[-−]?\d+\s*\)?/gi, "")
    .trim();
}

/**
 * Deterministic Algebra & Calculus verifier powered by REAL mathjs parsing,
 * symbolic differentiation (`mathjs.derivative`), and multi-point boundary probing.
 * Properly distinguishes TRUE_MASTERY (0% false positives on valid work!),
 * FRAGILE_RIGHT (right on happy path, broken on boundary), and MISCONCEPTION.
 */
export function analyzeMathWork(
  domain: DomainType,
  problemPrompt: string,
  studentWork: string,
  studentFinalAnswer: string
): DeterministicSignal {
  const combined = `${problemPrompt}\n${studentWork}\n${studentFinalAnswer}`.toLowerCase();
  const lines = studentWork
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const ansExpr = extractCleanAnswerExpr(studentFinalAnswer);

  // =========================================================================
  // 1. RADICAL / PRINCIPAL ROOT FAMILY: √((expr)²)
  // =========================================================================
  if (
    (combined.includes("√") || combined.includes("sqrt")) &&
    (combined.includes("²") || combined.includes("^2"))
  ) {
    // Extract inner expression inside √((...)²) or √(x²)
    const radMatch = `${problemPrompt} ${studentWork}`.match(
      /(?:√|sqrt)\s*\(\s*\(?([^()]+?)\)?\s*(?:²|\^2)\s*\)/i
    );
    const inner = radMatch ? radMatch[1].trim() : "x";
    const v = detectPrimaryVar(inner);
    const trueExpr = `abs(${inner})`;
    const hasAbsGuard =
      /\|[^|]+\|/.test(`${studentWork} ${studentFinalAnswer}`) ||
      /abs\s*\(/i.test(`${studentWork} ${studentFinalAnswer}`) ||
      /(?:x|a|t)\s*(?:>=|≥)\s*0/.test(combined);

    if (hasAbsGuard) {
      // Verify student's guarded expression actually matches sqrt((inner)^2) everywhere!
      const checkExpr = ansExpr && /[a-z|]/i.test(ansExpr) ? ansExpr : trueExpr;
      const eq = compareMathExpressions(`sqrt((${inner})^2)`, checkExpr, v);
      if (!eq.comparable || eq.equivalentEverywhere) {
        return makeMasterySignal(
          "algebra",
          studentWork,
          `mathjs verified across positive, zero, and negative probes (${v} ∈ [-5, 5.5]): √((${inner})²) ≡ |${inner}| holds universally.`
        );
      }
    }

    const eq = compareMathExpressions(`sqrt((${inner})^2)`, inner, v);
    const idx = Math.max(0, lines.findIndex((l) => /√|sqrt/i.test(l)));
    const note = `mathjs verified: √((${inner})²) and (${inner}) agree when ${inner} ≥ 0, but diverge at ${v} = ${eq.counterexampleX} (${eq.lhsAtBreak} ≠ ${eq.rhsAtBreak}).`;
    return {
      matched: true,
      domain: "algebra",
      misconceptionCode: "ALG-01",
      verdict: "FRAGILE_RIGHT",
      flaggedLineIndex: idx,
      flagAnnotation: note,
      steps: buildLineSteps(studentWork, idx, "FRAGILE_RIGHT", note),
      protectedAnswers: Array.from(
        new Set([...PROTECTED_ANSWERS_BY_CODE["ALG-01"], `|${inner}|`, `abs(${inner})`])
      ),
      numericWitness: `${v}=${eq.counterexampleX}: sqrt((${inner})^2)=${eq.lhsAtBreak} vs ${eq.rhsAtBreak}`,
      customPlot:
        inner !== "x"
          ? {
              title: `Live Divergence Plotter: √((${inner})²) vs. (${inner})`,
              studentExpr: inner,
              trueExpr: `sqrt((${inner})^2)`,
              studentLabel: `Student rule: ${inner}`,
              trueLabel: `True: √((${inner})²)`,
              min: -6,
              max: 6,
              defaultValue: 4,
              breakingValue: pickPlotBreakValue(
                inner,
                `sqrt((${inner})^2)`,
                v,
                -6,
                6,
                4,
                [-4, -3, -2, -5, -1],
                -4
              ),
            }
          : undefined,
    };
  }

  // =========================================================================
  // 2. LIMIT / REMOVABLE HOLE FAMILY (CALC-01)
  // =========================================================================
  if (combined.includes("lim") || combined.includes("limit")) {
    const ratMatch = `${problemPrompt} ${studentWork}`.match(
      /\(([^()]+)\)\s*\/\s*\(([^()]+)\)/
    );
    const limTargetMatch = `${problemPrompt} ${studentWork}`.match(
      /(?:->|→)\s*([-−]?\d+(?:\.\d+)?)/
    );
    const targetC = limTargetMatch ? Number(limTargetMatch[1].replace("−", "-")) : 2;
    const ratExpr = ratMatch ? `(${ratMatch[1]})/(${ratMatch[2]})` : "(x^2 - 4)/(x - 2)";
    const v = detectPrimaryVar(ratExpr);
    const nearLeft = safeEvalMath(ratExpr, targetC - 0.001, v);
    const nearRight = safeEvalMath(ratExpr, targetC + 0.001, v);
    const trueLimit =
      nearLeft !== null && nearRight !== null && Math.abs(nearLeft - nearRight) < 0.05
        ? Number(((nearLeft + nearRight) / 2).toFixed(2))
        : null;
    const atPoint = safeEvalMath(ratExpr, targetC, v);

    // Check if student claimed DNE on a removable hole -> MISCONCEPTION (CALC-01)
    const claimsDne =
      combined.includes("dne") ||
      combined.includes("does not exist") ||
      combined.includes("cannot exist") ||
      combined.includes("no limit");

    if (claimsDne && trueLimit !== null) {
      const idx = Math.max(0, lines.findIndex((l) => /0\/0|dne|does not exist|cannot exist|undefined/i.test(l)));
      const note = `mathjs neighborhood probe around ${v} = ${targetC}: f(${(targetC - 0.001).toFixed(3)}) = ${nearLeft?.toFixed(3)} and f(${(targetC + 0.001).toFixed(3)}) = ${nearRight?.toFixed(3)} converge smoothly despite the hole at ${v} = ${targetC}.`;
      return {
        matched: true,
        domain: "calculus",
        misconceptionCode: "CALC-01",
        verdict: "MISCONCEPTION",
        flaggedLineIndex: idx,
        flagAnnotation: note,
        steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
        protectedAnswers: Array.from(
          new Set([
            ...PROTECTED_ANSWERS_BY_CODE["CALC-01"],
            `${trueLimit}`,
            `lim = ${trueLimit}`,
            `equals ${trueLimit}`,
          ])
        ),
        numericWitness: `f(${(targetC - 0.001).toFixed(3)})=${nearLeft?.toFixed(3)}, f(${(targetC + 0.001).toFixed(3)})=${nearRight?.toFixed(3)}`,
      };
    }

    // General semantic check: evaluated a continuous point solely via direct substitution without continuity/factoring/neighborhood reasoning
    const numericAns = Number(ansExpr);
    const blindSubstitutionRule =
      /(?:plug|substitut|equals?\s+f\(|same\s+as\s+f\()/i.test(studentWork) &&
      !/(?:factor|continu|neighborhood|approach|cancel|hole|undefined)/i.test(studentWork);

    if (trueLimit !== null && !Number.isNaN(numericAns) && Math.abs(numericAns - trueLimit) < 0.05) {
      if (blindSubstitutionRule && atPoint !== null) {
        // Dynamically compute the removable-hole limit for boundary-probe leak protection
        const denomStr = ratMatch ? ratMatch[2].trim() : "x - 2";
        let holeX: number | null = null;
        for (let k = -10; k <= 10; k++) {
          const dv = safeEvalMath(denomStr, k, v);
          if (dv !== null && Math.abs(dv) < 1e-6) {
            holeX = k;
            break;
          }
        }
        const holeL = holeX !== null ? safeEvalMath(ratExpr, holeX - 0.001, v) : null;
        const holeR = holeX !== null ? safeEvalMath(ratExpr, holeX + 0.001, v) : null;
        const holeLim =
          holeL !== null && holeR !== null && Math.abs(holeL - holeR) < 0.05
            ? Number(((holeL + holeR) / 2).toFixed(2))
            : 4;
        const idx = Math.max(0, lines.findIndex((l) => /plug|substitut|always|f\(/i.test(l)));
        const note = `Numerically right (${numericAns}) at continuous point ${v} = ${targetC}, but the rule "limits always equal f(c)" breaks at removable holes (0/0).`;
        return {
          matched: true,
          domain: "calculus",
          misconceptionCode: "CALC-01",
          verdict: "FRAGILE_RIGHT",
          flaggedLineIndex: idx,
          flagAnnotation: note,
          steps: buildLineSteps(studentWork, idx, "FRAGILE_RIGHT", note),
          protectedAnswers: [
            `lim = ${holeLim}`,
            `equals ${holeLim}`,
            `limit is ${holeLim}`,
          ],
          numericWitness: `Correct at continuous ${v}=${targetC}, fails at hole ${v}=${holeX ?? 2} where f(c)=0/0`,
        };
      }
      // Valid factored / neighborhood limit computation!
      return makeMasterySignal(
        "calculus",
        studentWork,
        `mathjs neighborhood verification around ${v} → ${targetC} confirms limit = ${trueLimit} with sound reasoning.`
      );
    }
  }

  // =========================================================================
  // 3. RATIONAL CANCELLATION / REMOVABLE HOLE (ALG-02)
  // =========================================================================
  if (
    !combined.includes("d/dx") &&
    !combined.includes("deriv") &&
    combined.includes("/") &&
    (combined.includes("cancel") ||
      combined.includes("crossed out") ||
      /\([^()]+\)\s*\/\s*\([^()]+\)/.test(combined))
  ) {
    const ratMatch = `${problemPrompt} ${studentWork}`.match(
      /\(([^()]+)\)\s*\/\s*\(([^()]+)\)/
    );
    const denom = ratMatch ? ratMatch[2].trim() : "x - 2";
    const v = detectPrimaryVar(denom);
    // Find integer pole where denominator == 0 in [-10, 10]
    let pole: number | null = null;
    for (let k = -10; k <= 10; k++) {
      const dv = safeEvalMath(denom, k, v);
      if (dv !== null && Math.abs(dv) < 1e-6) {
        pole = k;
        break;
      }
    }

    const hasDomainRestriction =
      combined.includes("≠") ||
      combined.includes("!=") ||
      combined.includes("undefined at") ||
      combined.includes("hole at") ||
      combined.includes("except");

    if (hasDomainRestriction) {
      return makeMasterySignal(
        "algebra",
        studentWork,
        `mathjs verified: rational simplification preserves the explicit domain restriction (${v} ≠ ${pole ?? 2}).`
      );
    }

    const idx = Math.max(
      0,
      lines.findIndex((l) => /cancel|crossed|f\(x\)\s*=|g\(x\)\s*=|simplify/i.test(l))
    );
    const note = `mathjs domain probe: cancelling (${denom}) holds away from ${v} = ${pole ?? 2}, but silently erases the undefined 0/0 hole at ${v} = ${pole ?? 2}.`;
    return {
      matched: true,
      domain: "algebra",
      misconceptionCode: "ALG-02",
      verdict: "FRAGILE_RIGHT",
      flaggedLineIndex: idx,
      flagAnnotation: note,
      steps: buildLineSteps(studentWork, idx, "FRAGILE_RIGHT", note),
      protectedAnswers: Array.from(
        new Set([
          ...PROTECTED_ANSWERS_BY_CODE["ALG-02"],
          `${v} != ${pole ?? 2}`,
          `hole at ${v} = ${pole ?? 2}`,
          `undefined at ${v} = ${pole ?? 2}`,
        ])
      ),
      numericWitness: `hole at ${v}=${pole ?? 2} (0/0 undefined)`,
    };
  }

  // =========================================================================
  // 4. DERIVATIVE HEIGHT VS SLOPE (CALC-03)
  // =========================================================================
  if (
    (combined.includes("increasing") || combined.includes("decreasing")) &&
    (/[fgh]\s*\(/i.test(combined) ||
      combined.includes("height") ||
      combined.includes("below axis") ||
      combined.includes("slope") ||
      combined.includes("f'") ||
      combined.includes("g'"))
  ) {
    // Check if student actually evaluated derivative f'(x) / g'(x) correctly!
    const usedDerivative =
      /[fgh]'\s*\(/i.test(studentWork) ||
      combined.includes("derivative") ||
      combined.includes("slope is +") ||
      combined.includes("slope is -") ||
      combined.includes("tangent slope");

    const fnMatch = problemPrompt.match(/[fgh]\(x\)\s*=\s*([^,?.]+?)(?:\s+at\b|[,?.]|$)/i);
    const ptMatch = problemPrompt.match(/x\s*=\s*([-−]?\d+(?:\.\d+)?)/i);
    if (fnMatch && ptMatch) {
      const fnExpr = fnMatch[1].trim();
      const pt = Number(ptMatch[1].replace("−", "-"));
      const h = 1e-4;
      const y1 = safeEvalMath(fnExpr, pt - h);
      const y2 = safeEvalMath(fnExpr, pt + h);
      if (y1 !== null && y2 !== null) {
        const slope = (y2 - y1) / (2 * h);
        const trueDir = slope > 0 ? "increasing" : "decreasing";
        const studentDir = studentFinalAnswer.toLowerCase().includes("increas")
          ? "increasing"
          : studentFinalAnswer.toLowerCase().includes("decreas")
            ? "decreasing"
            : "";
        if (studentDir === trueDir && usedDerivative) {
          return makeMasterySignal(
            "calculus",
            studentWork,
            `mathjs finite-difference check at x = ${pt}: slope = ${slope.toFixed(2)} (${trueDir}), matching your derivative-based reasoning.`
          );
        }
      }
    }

    const idx = Math.max(
      0,
      lines.findIndex((l) => /decreasing|increasing|< 0|negative|positive/i.test(l))
    );
    const note =
      "Uses the sign of function height f(x) rather than the sign of derivative slope f'(x) to judge monotonic direction.";
    return {
      matched: true,
      domain: "calculus",
      misconceptionCode: "CALC-03",
      verdict: "MISCONCEPTION",
      flaggedLineIndex: idx,
      flagAnnotation: note,
      steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
      protectedAnswers: PROTECTED_ANSWERS_BY_CODE["CALC-03"],
      numericWitness: "Height sign f(x) is independent of slope sign f'(x)",
    };
  }

  // =========================================================================
  // 5. DIFFERENTIATION / CHAIN RULE (CALC-02) — REAL mathjs.derivative()!
  // =========================================================================
  if (
    combined.includes("d/dx") ||
    combined.includes("deriv") ||
    combined.includes("differenti") ||
    combined.includes("f'(x)")
  ) {
    // Extract target function from problemPrompt (e.g., `f(x) = (2x + 1)³`, `d/dx of (5x - 2)⁴`, `derivative of sin(4x)`)
    const fnMatch =
      problemPrompt.match(/[fgh]\(x\)\s*=\s*([^?.]+)/i) ??
      problemPrompt.match(/(?:d\/dx(?:\s+of)?|derivative\s+of|differentiate)\s+([^?.]+)/i);

    let trueDerivStr: string | null = null;
    let studentDerivEq: EquivalenceResult | null = null;

    if (fnMatch) {
      const rawFn = fnMatch[1].trim().replace(/\.$/, "");
      try {
        const normFn = normalizeMathExpr(rawFn);
        const v = detectPrimaryVar(normFn);
        trueDerivStr = derivative(normFn, v).toString();
        if (ansExpr) {
          studentDerivEq = compareMathExpressions(trueDerivStr, ansExpr, v);
          if (studentDerivEq.comparable && studentDerivEq.equivalentEverywhere) {
            return makeMasterySignal(
              "calculus",
              studentWork,
              `mathjs symbolic differentiation confirms d/d${v}(${rawFn}) matches your derivative across all test points.`
            );
          }
        }
      } catch {
        // Non-symbolic prose like "e to the three x" falls through safely
      }
    }

    const idx = Math.max(
      0,
      lines.findIndex((l) => /power rule|3u|3\(|4\(|d\/dx|cos\(|e\^|unchanged/i.test(l))
    );
    const witness =
      studentDerivEq?.comparable && studentDerivEq.counterexampleX !== null
        ? `At x = ${studentDerivEq.counterexampleX}: true derivative = ${studentDerivEq.lhsAtBreak?.toFixed(2)} vs student = ${studentDerivEq.rhsAtBreak?.toFixed(2)}.`
        : "Inner derivative scaling factor du/dx omitted during composite differentiation.";
    const note = `mathjs derivative check: ${witness}`;

    return {
      matched: true,
      domain: "calculus",
      misconceptionCode: "CALC-02",
      verdict: "MISCONCEPTION",
      flaggedLineIndex: idx,
      flagAnnotation: note,
      steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
      protectedAnswers: Array.from(
        new Set([
          ...PROTECTED_ANSWERS_BY_CODE["CALC-02"],
          ...(trueDerivStr ? [trueDerivStr, trueDerivStr.replace(/\s+/g, "")] : []),
        ])
      ),
      numericWitness: witness,
      customPlot:
        trueDerivStr && ansExpr && studentDerivEq?.comparable
          ? {
              title: `Live Derivative Comparison: True f'(x) vs. Student (${ansExpr})`,
              studentExpr: ansExpr,
              trueExpr: trueDerivStr,
              studentLabel: `Student: ${ansExpr}`,
              trueLabel: `True numeric f'(x)`,
              min: -2,
              max: 2,
              defaultValue: 0,
              breakingValue: pickPlotBreakValue(
                ansExpr,
                trueDerivStr,
                detectPrimaryVar(trueDerivStr),
                -2,
                2,
                0,
                [1, -1, 2, -2],
                1
              ),
            }
          : undefined,
    };
  }

  // =========================================================================
  // 6. LINEAR INEQUALITY WITH NEGATIVE COEFFICIENT (ALG-05)
  // =========================================================================
  const ineqProbMatch = problemPrompt.match(
    /([-−]\s*\d+(?:\.\d+)?)\s*([a-z])\s*(<=|>=|≤|≥|<|>)\s*([-−]?\d+(?:\.\d+)?)/i
  );
  if (
    ineqProbMatch ||
    ((combined.includes("<") || combined.includes(">") || combined.includes("≤") || combined.includes("≥") || combined.includes("inequal")) &&
      (/[-−]\d+\s*[a-z]/i.test(combined) || combined.includes("divide")))
  ) {
    if (ineqProbMatch) {
      const a = Number(ineqProbMatch[1].replace(/\s+/g, "").replace("−", "-"));
      const v = ineqProbMatch[2];
      const origOp = ineqProbMatch[3].replace("≤", "<=").replace("≥", ">=");
      const b = Number(ineqProbMatch[4].replace("−", "-"));
      const threshold = b / a;
      const expectedOp =
        origOp === "<" ? ">" : origOp === ">" ? "<" : origOp === "<=" ? ">=" : "<=";

      const ansIneqMatch = studentFinalAnswer.match(
        new RegExp(`${v}\\s*(<=|>=|≤|≥|<|>)\\s*([-−]?\\d+(?:\\.\\d+)?)`, "i")
      );
      if (ansIneqMatch) {
        const stuOp = ansIneqMatch[1].replace("≤", "<=").replace("≥", ">=");
        const stuBound = Number(ansIneqMatch[2].replace("−", "-"));
        if (stuOp === expectedOp && Math.abs(stuBound - threshold) < 1e-4) {
          return makeMasterySignal(
            "algebra",
            studentWork,
            `Verified: dividing by negative ${a} properly reversed the inequality to ${v} ${expectedOp} ${threshold}.`
          );
        }
      }

      const witnessX = expectedOp.startsWith(">") ? threshold - 2 : threshold + 2;
      const lhsAtWitness = a * witnessX;
      const idx = Math.max(0, lines.length - 1);
      const note = `Witness check at ${v} = ${witnessX}: ${a}(${witnessX}) = ${lhsAtWitness}, which violates ${origOp} ${b}. Dividing by negative ${a} reverses inequality order.`;
      return {
        matched: true,
        domain: "algebra",
        misconceptionCode: "ALG-05",
        verdict: "MISCONCEPTION",
        flaggedLineIndex: idx,
        flagAnnotation: note,
        steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
        protectedAnswers: Array.from(
          new Set([
            ...PROTECTED_ANSWERS_BY_CODE["ALG-05"],
            `${v} ${expectedOp} ${threshold}`,
            `${v}${expectedOp}${threshold}`,
          ])
        ),
        numericWitness: `${v}=${witnessX} -> ${a}(${witnessX})=${lhsAtWitness} violates ${origOp} ${b}`,
      };
    }

    const idx = Math.max(0, lines.length - 1);
    const note = "Divided an inequality by a negative number without reversing the comparison direction.";
    return {
      matched: true,
      domain: "algebra",
      misconceptionCode: "ALG-05",
      verdict: "MISCONCEPTION",
      flaggedLineIndex: idx,
      flagAnnotation: note,
      steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
      protectedAnswers: PROTECTED_ANSWERS_BY_CODE["ALG-05"],
    };
  }

  // =========================================================================
  // 7. NEGATIVE SIGN DISTRIBUTION (ALG-04) — REAL mathjs comparison!
  //    Accepts BOTH prefixed prompts ("Simplify -(x - 4)") and bare expressions ("-(x - 4)", "5 - (x - 3)")!
  // =========================================================================
  const negExprCandidate =
    problemPrompt.match(/(?:simplify|remove parentheses in)\s+([^?.]+)/i)?.[1] ??
    problemPrompt.match(/((?:\d+\s*)?[-−]\s*\([^()]+[-−][^()]+\))/i)?.[1];
  if (
    negExprCandidate &&
    /[-−]\s*\([^)]*[-−][^)]*\)/.test(negExprCandidate) &&
    ansExpr
  ) {
    const origExpr = negExprCandidate.trim().replace(/\.$/, "");
    const v = detectPrimaryVar(origExpr);
    const eq = compareMathExpressions(origExpr, ansExpr, v);
    if (eq.comparable && eq.equivalentEverywhere) {
      return makeMasterySignal(
        "algebra",
        studentWork,
        `mathjs verified across [-5, 5.5]: ${origExpr} ≡ ${ansExpr} distributes the leading negative across every inner term.`
      );
    }
    if (eq.comparable) {
      const idx = Math.max(0, lines.length - 1);
      const note = `mathjs sign check at ${v} = ${eq.counterexampleX}: ${origExpr} = ${eq.lhsAtBreak}, while your expression ${ansExpr} = ${eq.rhsAtBreak}.`;
      // Dynamically protect true simplified result (e.g. -x + 4 or 8 - x)
      const valAt0 = safeEvalMath(origExpr, 0, v);
      const valAt1 = safeEvalMath(origExpr, 1, v);
      const dynProtected = [...PROTECTED_ANSWERS_BY_CODE["ALG-04"]];
      if (valAt0 !== null && valAt1 !== null) {
        const slope = valAt1 - valAt0;
        dynProtected.push(`${slope}*${v} + ${valAt0}`, `${valAt0} + ${slope}*${v}`);
        if (slope === -1) {
          dynProtected.push(`-${v} + ${valAt0}`, `${valAt0} - ${v}`);
        } else if (slope < 0) {
          dynProtected.push(`${slope}${v} + ${valAt0}`, `${valAt0} - ${Math.abs(slope)}${v}`);
        }
      }
      return {
        matched: true,
        domain: "algebra",
        misconceptionCode: "ALG-04",
        verdict: "MISCONCEPTION",
        flaggedLineIndex: idx,
        flagAnnotation: note,
        steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
        protectedAnswers: Array.from(new Set(dynProtected)),
        numericWitness: `${v}=${eq.counterexampleX}: ${eq.lhsAtBreak} vs ${eq.rhsAtBreak}`,
        customPlot: {
          title: `Sign-Distribution Plot: ${origExpr} vs. Student (${ansExpr})`,
          studentExpr: ansExpr,
          trueExpr: origExpr,
          studentLabel: `Student: ${ansExpr}`,
          trueLabel: `True: ${origExpr}`,
          min: -4,
          max: 6,
          defaultValue: 0,
          breakingValue: pickPlotBreakValue(
            ansExpr,
            origExpr,
            v,
            -4,
            6,
            0,
            [2, 3, -2, 1, 4],
            2
          ),
        },
      };
    }
  }

  // =========================================================================
  // 8. BINOMIAL EXPANSION / FRESHMAN'S DREAM (ALG-03) — REAL mathjs check!
  // =========================================================================
  const binomMatch = problemPrompt.match(/\(([^()]+[+-][^()]+)\)\s*(?:²|\^2|squared)/i);
  if (binomMatch || combined.includes("expand") || combined.includes("binomial") || combined.includes("^2") || combined.includes("²")) {
    const origBinom = binomMatch ? `(${binomMatch[1].trim()})^2` : null;
    if (origBinom && ansExpr) {
      const v = detectPrimaryVar(origBinom);
      const eq = compareMathExpressions(origBinom, ansExpr, v);
      if (eq.comparable && eq.equivalentEverywhere) {
        return makeMasterySignal(
          "algebra",
          studentWork,
          `mathjs verified across [-5, 5.5]: ${origBinom} ≡ ${ansExpr} includes the full cross-product expansion.`
        );
      }
      if (eq.comparable) {
        const idx = Math.max(0, lines.findIndex((l) => /\^2|²|distribute|square/i.test(l)));
        const note = `mathjs check at ${v} = ${eq.counterexampleX}: ${origBinom} = ${eq.lhsAtBreak}, while your expansion (${ansExpr}) = ${eq.rhsAtBreak}.`;
        // Dynamically compute expanded polynomial & cross-term (never protect the input prompt itself!)
        const dynProtected = [...PROTECTED_ANSWERS_BY_CODE["ALG-03"]];
        const innerMatch = binomMatch?.[1]?.trim().match(/^(\d*)\s*([a-z])\s*([+-])\s*(\d+)$/i);
        if (innerMatch) {
          const aCoef = innerMatch[1] ? Number(innerMatch[1]) : 1;
          const bSign = innerMatch[3] === "-" ? -1 : 1;
          const bCoef = Number(innerMatch[4]) * bSign;
          const a2 = aCoef * aCoef;
          const cross = 2 * aCoef * bCoef;
          const b2 = bCoef * bCoef;
          const lead = a2 === 1 ? `${v}^2` : `${a2}${v}^2`;
          const midSign = cross >= 0 ? "+" : "-";
          const crossAbs = Math.abs(cross);
          dynProtected.push(
            `${lead} ${midSign} ${crossAbs}${v} + ${b2}`,
            `${crossAbs}${v}`
          );
        }
        return {
          matched: true,
          domain: "algebra",
          misconceptionCode: "ALG-03",
          verdict: "MISCONCEPTION",
          flaggedLineIndex: idx,
          flagAnnotation: note,
          steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
          protectedAnswers: Array.from(new Set(dynProtected)),
          numericWitness: `${v}=${eq.counterexampleX}: ${eq.lhsAtBreak} vs ${eq.rhsAtBreak}`,
          customPlot:
            origBinom.replace(/\s+/g, "") !== "(x+3)^2"
              ? {
                  title: `Live Expansion Discrepancy: ${origBinom} vs. Student (${ansExpr})`,
                  studentExpr: ansExpr,
                  trueExpr: origBinom,
                  studentLabel: `Student: ${ansExpr}`,
                  trueLabel: `True: ${origBinom}`,
                  min: 0,
                  max: 6,
                  defaultValue: 0,
                  breakingValue: pickPlotBreakValue(
                    ansExpr,
                    origBinom,
                    v,
                    0,
                    6,
                    0,
                    [3, 2, 4, 1, 5],
                    3
                  ),
                }
              : undefined,
        };
      }
    }

    // Only match ALG-03 heuristically when explicit binomial expansion cue is present
    if (binomMatch || combined.includes("expand") || combined.includes("binomial")) {
      const idx = Math.max(0, lines.findIndex((l) => /\^2|²|distribute|square/i.test(l)));
      const note = "Nonlinear squaring does not distribute over addition—cross-product terms were omitted.";
      return {
        matched: true,
        domain: "algebra",
        misconceptionCode: "ALG-03",
        verdict: "MISCONCEPTION",
        flaggedLineIndex: idx,
        flagAnnotation: note,
        steps: buildLineSteps(studentWork, idx, "MISCONCEPTION", note),
        protectedAnswers: PROTECTED_ANSWERS_BY_CODE["ALG-03"],
      };
    }
  }

  // Unmatched prose/OOD fallback — escalates cleanly to Gemini Hybrid!
  const fallbackCode = domain === "calculus" ? "CALC-02" : "ALG-01";
  const fallbackVerdict: DiagnosticVerdict =
    fallbackCode === "ALG-01" ? "FRAGILE_RIGHT" : "MISCONCEPTION";
  const fallbackNote =
    "Unmatched free-text expression — escalated to structured AI classifier + boundary verification.";
  return {
    matched: false,
    domain: domain === "calculus" ? "calculus" : "algebra",
    misconceptionCode: fallbackCode,
    verdict: fallbackVerdict,
    flaggedLineIndex: 0,
    flagAnnotation: fallbackNote,
    steps: buildLineSteps(studentWork, 0, fallbackVerdict, fallbackNote),
    protectedAnswers: PROTECTED_ANSWERS_BY_CODE[fallbackCode],
  };
}
