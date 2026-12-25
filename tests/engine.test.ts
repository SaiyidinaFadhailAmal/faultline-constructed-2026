import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MISCONCEPTIONS } from "@/data/ontology";
import { PRESET_REPORTS } from "@/data/presets";
import { SERVER_TRANSFER_KEYS } from "@/data/transferKeys";
import { analyzeCsWork } from "@/engine/csTracer";
import { runHybridDiagnosis, sanitizeChallengeForClient } from "@/engine/hybridPipeline";
import { auditAndSanitizeHints, detectAnswerLeak } from "@/engine/leakGuard";
import {
  analyzeMathWork,
  compareMathExpressions,
  PROTECTED_ANSWERS_BY_CODE,
} from "@/engine/mathVerifier";
import { findDirectedPath, validateOntologyIntegrity } from "@/engine/prerequisiteDag";
import {
  evaluateAreaModel,
  evaluateFunctionPlot,
  evaluateTraceStepper,
} from "@/lib/counterexampleMath";
import type { BenchmarkReport, SocraticHintTier } from "@/lib/types";

describe("28-Node Prerequisite DAG Integrity", () => {
  it("validates 28 nodes, acyclic DAG topology, and all 12 misconception paths", () => {
    const integrity = validateOntologyIntegrity();
    expect(integrity.totalNodes).toBe(28);
    expect(integrity.isAcyclic).toBe(true);
    expect(integrity.invalidSchemas).toEqual([]);
    expect(integrity.valid).toBe(true);
  });

  it("finds shortest upstream paths via BFS", () => {
    expect(findDirectedPath("N03", "N09")).toEqual(["N03", "N08", "N09"]);
    expect(findDirectedPath("C03", "C09")).toEqual(["C03", "C05", "C09"]);
  });
});

describe("Deterministic Math Verifier (Real mathjs Symbolic + Derivative)", () => {
  it("separates positive-only match (Fragile-Right) from universal equivalence", () => {
    const res = compareMathExpressions("sqrt(x^2)", "x");
    expect(res.comparable).toBe(true);
    expect(res.equivalentOnPositive).toBe(true);
    expect(res.equivalentEverywhere).toBe(false);
    expect(res.counterexampleX).toBeLessThan(0);
  });

  it("detects ALG-01 FRAGILE_RIGHT on √(x²) = x at x = 4", () => {
    const sig = analyzeMathWork(
      "algebra",
      "Simplify √(x²) at x = 4",
      "Step 1: √(x²) = x\nStep 2: 4",
      "4"
    );
    expect(sig.matched).toBe(true);
    expect(sig.misconceptionCode).toBe("ALG-01");
    expect(sig.verdict).toBe("FRAGILE_RIGHT");
  });

  it("detects ALG-02 FRAGILE_RIGHT on domain-blind cancellation", () => {
    const sig = analyzeMathWork(
      "algebra",
      "Simplify (x^2 - 4)/(x - 2) at x = 5",
      "Step 1: Factor\nStep 2: Cancel (x - 2) -> x + 2\nStep 3: 7",
      "7"
    );
    expect(sig.matched).toBe(true);
    expect(sig.misconceptionCode).toBe("ALG-02");
    expect(sig.verdict).toBe("FRAGILE_RIGHT");
  });

  it("detects ALG-03, ALG-04, ALG-05, CALC-01, CALC-02, CALC-03 accurately", () => {
    expect(
      analyzeMathWork("algebra", "Expand (x + 3)^2", "(x + 3)^2 = x^2 + 9", "x^2 + 9").misconceptionCode
    ).toBe("ALG-03");
    expect(
      analyzeMathWork("algebra", "Simplify -(x - 4)", "-(x - 4) = -x - 4", "-x - 4").misconceptionCode
    ).toBe("ALG-04");
    expect(
      analyzeMathWork("algebra", "Solve -2x < 6", "Divide by -2 -> x < -3", "x < -3").misconceptionCode
    ).toBe("ALG-05");
    expect(
      analyzeMathWork("calculus", "Find lim_{x->2} (x^2-4)/(x-2)", "Plug 2 -> 0/0 -> DNE", "DNE").misconceptionCode
    ).toBe("CALC-01");
    expect(
      analyzeMathWork("calculus", "Differentiate f(x) = (2x+1)^3", "Power rule: 3(2x+1)^2", "3(2x+1)^2").misconceptionCode
    ).toBe("CALC-02");
    expect(
      analyzeMathWork("calculus", "Is f(x)=x^2-4 increasing at x=1?", "f(1)=-3 < 0 so decreasing", "Decreasing").misconceptionCode
    ).toBe("CALC-03");
  });

  it("distinguishes CALC-01 FRAGILE_RIGHT (continuous direct plug) from MISCONCEPTION (DNE at hole)", () => {
    const fragile = analyzeMathWork(
      "calculus",
      "Find lim_{x->5} (x² - 4) / (x - 2) and state your general limit rule.",
      "Step 1: Limits always equal f(c), so just plug x = 5 directly\nStep 2: 7",
      "7"
    );
    expect(fragile.misconceptionCode).toBe("CALC-01");
    expect(fragile.verdict).toBe("FRAGILE_RIGHT");

    const wrong = analyzeMathWork(
      "calculus",
      "Find lim_{x->2} (x² - 4) / (x - 2).",
      "Plug x = 2 -> 0/0 -> DNE",
      "DNE"
    );
    expect(wrong.misconceptionCode).toBe("CALC-01");
    expect(wrong.verdict).toBe("MISCONCEPTION");
  });

  it("detects bare ALG-04 expressions without a 'Simplify ' prefix", () => {
    const bareWrong = analyzeMathWork("algebra", "-(x - 4)", "-(x - 4) = -x - 4", "-x - 4");
    expect(bareWrong.matched).toBe(true);
    expect(bareWrong.misconceptionCode).toBe("ALG-04");
    expect(bareWrong.verdict).toBe("MISCONCEPTION");

    const bareRight = analyzeMathWork("algebra", "-(x - 4)", "Distribute -1 -> -x + 4", "-x + 4");
    expect(bareRight.verdict).toBe("TRUE_MASTERY");
  });

  it("emits dynamic custom_math plot & dynamic protected answers for non-preset algebra/calculus inputs", () => {
    const binom = analyzeMathWork(
      "algebra",
      "Expand (a + 5)².",
      "Square both terms: a² + 25",
      "a^2 + 25"
    );
    expect(binom.misconceptionCode).toBe("ALG-03");
    expect(binom.customPlot).toBeDefined();
    expect(binom.customPlot!.trueExpr).toBe("(a + 5)^2");
    expect(binom.protectedAnswers).toContain("10a");
    expect(binom.protectedAnswers).not.toContain("(a + 5)^2");

    const deriv = analyzeMathWork(
      "calculus",
      "Find d/dx of (5x - 2)^4.",
      "Power rule: 4(5x - 2)^3",
      "4(5x - 2)^3"
    );
    expect(deriv.misconceptionCode).toBe("CALC-02");
    expect(deriv.customPlot).toBeDefined();
    expect(deriv.protectedAnswers.length).toBeGreaterThan(3);
  });
});

describe("Valid-Work Negative Controls (TRUE_MASTERY — 0% False Positives)", () => {
  it("affirms TRUE_MASTERY on valid √(x²) = |x|", () => {
    const sig = analyzeMathWork("algebra", "Simplify √(x²)", "√(x²) = |x|", "|x|");
    expect(sig.matched).toBe(true);
    expect(sig.verdict).toBe("TRUE_MASTERY");
    expect(sig.misconceptionCode).toBe("NONE");
  });

  it("affirms TRUE_MASTERY on domain-restricted rational cancellation (x ≠ 2)", () => {
    const sig = analyzeMathWork(
      "algebra",
      "Simplify f(x) = (x² - 4)/(x - 2)",
      "Cancel for x ≠ 2 -> x + 2, x ≠ 2",
      "x + 2, x ≠ 2"
    );
    expect(sig.verdict).toBe("TRUE_MASTERY");
  });

  it("affirms TRUE_MASTERY on valid binomial expansion (x + 3)² = x² + 6x + 9", () => {
    const sig = analyzeMathWork(
      "algebra",
      "Expand (x + 3)²",
      "(x+3)(x+3) = x^2 + 6x + 9",
      "x^2 + 6x + 9"
    );
    expect(sig.verdict).toBe("TRUE_MASTERY");
  });

  it("affirms TRUE_MASTERY on valid negative distribution -(x - 4) = -x + 4", () => {
    const sig = analyzeMathWork("algebra", "Simplify -(x - 4)", "Distribute -1 -> -x + 4", "-x + 4");
    expect(sig.verdict).toBe("TRUE_MASTERY");
  });

  it("affirms TRUE_MASTERY on valid inequality reversal -2x < 6 => x > -3", () => {
    const sig = analyzeMathWork("algebra", "Solve -2x < 6", "Divide by -2 and flip -> x > -3", "x > -3");
    expect(sig.verdict).toBe("TRUE_MASTERY");
  });

  it("affirms TRUE_MASTERY on valid chain rule d/dx (2x + 1)³ = 6(2x + 1)² via mathjs.derivative", () => {
    const sig = analyzeMathWork(
      "calculus",
      "Differentiate f(x) = (2x + 1)^3",
      "Chain rule: 3(2x+1)^2 * 2 = 6(2x+1)^2",
      "6(2x + 1)^2"
    );
    expect(sig.verdict).toBe("TRUE_MASTERY");
  });

  it("affirms TRUE_MASTERY on valid derivative sign reasoning f'(1) = +2 > 0", () => {
    const sig = analyzeMathWork(
      "calculus",
      "For f(x) = x^2 - 4 at x = 1, is f increasing or decreasing?",
      "Derivative f'(x) = 2x, so f'(1) = +2 > 0 -> increasing",
      "Increasing"
    );
    expect(sig.verdict).toBe("TRUE_MASTERY");
  });

  it("affirms TRUE_MASTERY on valid CS recursion (n <= 1), safe clone ([...a]), half-open loop (< arr.length), and outer reassignment", () => {
    expect(
      analyzeCsWork(
        "Factorial for n >= 0",
        "function fact(n) {\n  if (n <= 1) return 1;\n  return n * fact(n - 1);\n}",
        "6"
      ).verdict
    ).toBe("TRUE_MASTERY");
    expect(
      analyzeCsWork(
        "Clone a before pushing",
        "const a = [10, 20];\nconst b = [...a];\nb.push(30);",
        "2"
      ).verdict
    ).toBe("TRUE_MASTERY");
    expect(
      analyzeCsWork(
        "Sum arr",
        "let sum = 0;\nfor (let i = 0; i < arr.length; i++) { sum += arr[i]; }",
        "60"
      ).verdict
    ).toBe("TRUE_MASTERY");
    expect(
      analyzeCsWork(
        "Update total when bonus is true",
        "let total = 10;\nif (bonus) {\n  total = 25;\n}\nreturn total;",
        "25"
      ).verdict
    ).toBe("TRUE_MASTERY");
  });
});

describe("Deterministic CS Static Tracer", () => {
  it("detects CS-01 happy-path recursion and flags exact base-case line", () => {
    const sig = analyzeCsWork(
      "Factorial for n >= 0",
      "function fact(n) {\n  if (n === 1) return 1;\n  return n * fact(n - 1);\n}",
      "6"
    );
    expect(sig.misconceptionCode).toBe("CS-01");
    expect(sig.verdict).toBe("FRAGILE_RIGHT");
    expect(sig.flaggedLineIndex).toBe(1);
  });

  it("detects CS-04 shadowing on bonus=false as FRAGILE_RIGHT and flags inner L3, never outer L1", () => {
    const sig = analyzeCsWork(
      "Update total to 25 when bonus is true. Tested with bonus = false.",
      "let total = 10;\nif (bonus) {\n  let total = 25;\n}\nreturn total;",
      "10"
    );
    expect(sig.misconceptionCode).toBe("CS-04");
    expect(sig.verdict).toBe("FRAGILE_RIGHT");
    expect(sig.flaggedLineIndex).toBe(2);
    expect(sig.steps[0].status).toBe("valid");
    expect(sig.steps[2].status).toBe("fragile_assumption");
    expect(sig.protectedAnswers).toContain("total = 25");
    expect(sig.protectedAnswers).not.toContain("total =");
  });

  it("detects CS-04 shadowing on bonus=true wrong prediction as MISCONCEPTION", () => {
    const sig = analyzeCsWork(
      "Update total to 25 when bonus is true",
      "let total = 10;\nif (bonus) {\n  let total = 25;\n}\nreturn total;",
      "25"
    );
    expect(sig.misconceptionCode).toBe("CS-04");
    expect(sig.verdict).toBe("MISCONCEPTION");
  });

  it("detects unseen generic recursion & boolean-false shadowing names without dataset hardcoding", () => {
    const validRec = analyzeCsWork(
      "Compute triangular number for k >= 0",
      "function triNum(k) {\n  if (k <= 1) return k;\n  return k + triNum(k - 1);\n}",
      "6"
    );
    expect(validRec.verdict).toBe("TRUE_MASTERY");

    const genericShadow = analyzeCsWork(
      "Update quota when promo is true. Tested with promo = false.",
      "let quota = 5;\nif (promo) {\n  let quota = 50;\n}\nreturn quota;",
      "5"
    );
    expect(genericShadow.misconceptionCode).toBe("CS-04");
    expect(genericShadow.verdict).toBe("FRAGILE_RIGHT");
    expect(genericShadow.protectedAnswers).toContain("quota = 50");
  });

  it("detects CS-02 reference aliasing and CS-03 off-by-one loop", () => {
    expect(
      analyzeCsWork("Predict a.length", "const b = a;\nb.push(30);", "2").misconceptionCode
    ).toBe("CS-02");
    const obo = analyzeCsWork(
      "Sum nums",
      "for (let i = 0; i <= nums.length; i++) { sum += nums[i]; }",
      "60"
    );
    expect(obo.misconceptionCode).toBe("CS-03");
    expect(obo.protectedAnswers).toContain("i < nums.length");
  });
});

describe("3-Layer Deterministic Answer-Leak Firewall (LeakGuard)", () => {
  it("blocks symbolic equivalence leaks via mathjs and code-patch leaks", () => {
    expect(
      detectAnswerLeak("Just rewrite the answer as `9 + 6*x + x^2`.", PROTECTED_ANSWERS_BY_CODE["ALG-03"])
    ).toBe(true);
    expect(
      detectAnswerLeak("Simply change the condition to `if (n <= 1)`.", PROTECTED_ANSWERS_BY_CODE["CS-01"])
    ).toBe(true);
    expect(
      detectAnswerLeak("Therefore the correct simplification is |x|.", PROTECTED_ANSWERS_BY_CODE["ALG-01"])
    ).toBe(true);
    expect(
      detectAnswerLeak("Test x = -4 before simplifying—what sign does (-4)^2 have?", PROTECTED_ANSWERS_BY_CODE["ALG-01"])
    ).toBe(false);
  });

  it("blocks spaced and reordered polynomial leaks via Layer-1 mathjs symbolic equivalence", () => {
    // Reordered polynomial against spaced dynamic target "a^2 + 10a + 25"
    expect(detectAnswerLeak("Rewrite it as `25 + 10*a + a^2`.", ["a^2 + 10a + 25"])).toBe(true);
    // Commuted linear expression against spaced target "-x + 4"
    expect(detectAnswerLeak("Simplifying gives `4 - x`.", ["-x + 4"])).toBe(true);
    // Non-equivalent wrong expression does not trigger false leak
    expect(detectAnswerLeak("Your rule gave `a^2 + 25`, which misses area.", ["a^2 + 10a + 25"])).toBe(false);
  });

  it("rewrites leaky AI hints to guaranteed zero-leak Socratic fallbacks", () => {
    const leakyHints: SocraticHintTier[] = [
      { tier: 1, label: "Boundary", prompt: "Try plugging x = -4 into the square first." },
      { tier: 2, label: "Leaky Hint", prompt: "The answer is simply `abs(x)` so use |x|." },
      { tier: 3, label: "Bridge", prompt: "What operator makes both -4 and +4 positive?" },
    ];
    const { sanitizedHints, telemetry } = auditAndSanitizeHints(
      leakyHints,
      PROTECTED_ANSWERS_BY_CODE["ALG-01"]
    );
    expect(telemetry.checksRun).toBe(3);
    expect(telemetry.blockedLeaks).toBe(1);
    expect(telemetry.finalStatus).toBe("REWRITTEN_ZERO_LEAK");
    for (const h of sanitizedHints) {
      expect(detectAnswerLeak(h.prompt, PROTECTED_ANSWERS_BY_CODE["ALG-01"])).toBe(false);
    }
  });
});

describe("Counterexample Math & Dynamic Custom Math Plotting", () => {
  it("ALG-05 ineq_flip masks flaw at x=0 and contradicts at x=-5", () => {
    const atZero = evaluateFunctionPlot("ineq_flip", 0, -6, 4);
    const atBreak = evaluateFunctionPlot("ineq_flip", -5, -6, 4);
    expect(atZero.divergesAtCurrent).toBe(false);
    expect(atBreak.divergesAtCurrent).toBe(true);
  });

  it("CALC-03 deriv_vs_val masks flaw at x=-1 and contradicts at x=1", () => {
    const sameSign = evaluateFunctionPlot("deriv_vs_val", -1, -3, 3);
    const oppSign = evaluateFunctionPlot("deriv_vs_val", 1, -3, 3);
    expect(sameSign.divergesAtCurrent).toBe(false);
    expect(oppSign.divergesAtCurrent).toBe(true);
  });

  it("custom_math dynamically evaluates arbitrary student vs true mathjs expressions (including non-x variables)", () => {
    const atZero = evaluateFunctionPlot("custom_math", 0, 0, 6, "a^2 + 25", "(a + 5)^2");
    const atTwo = evaluateFunctionPlot("custom_math", 2, 0, 6, "a^2 + 25", "(a + 5)^2");
    expect(atZero.divergesAtCurrent).toBe(false);
    expect(atTwo.divergesAtCurrent).toBe(true);
    expect(atTwo.currentStudentY).toBe("29");
    expect(atTwo.currentTrueY).toBe("49");
  });

  it("keeps every dynamic customPlot breakingValue strictly inside [min, max] with live divergence and custom probe text", async () => {
    const cases = [
      {
        domain: "algebra" as const,
        problemPrompt: "Expand (m + 4)^2.",
        studentWork: "Step 1: Square both terms -> m^2 + 16",
        studentFinalAnswer: "m^2 + 16",
      },
      {
        domain: "algebra" as const,
        problemPrompt: "Simplify -(k - 6)",
        studentWork: "Step 1: -(k - 6) = -k - 6",
        studentFinalAnswer: "-k - 6",
      },
      {
        domain: "calculus" as const,
        problemPrompt: "Find d/dx of (3x + 1)^3.",
        studentWork: "Step 1: Power rule -> 3(3x + 1)^2",
        studentFinalAnswer: "3(3x + 1)^2",
      },
    ];

    for (const c of cases) {
      const report = await runHybridDiagnosis(c, { useAi: false, bypassCache: true });
      const lab = report.counterexampleLab;
      expect(lab.evaluatorKey).toBe("custom_math");
      expect(lab.breakingValue).toBeGreaterThanOrEqual(lab.min);
      expect(lab.breakingValue).toBeLessThanOrEqual(lab.max);
      expect(lab.defaultValue).toBeGreaterThanOrEqual(lab.min);
      expect(lab.defaultValue).toBeLessThanOrEqual(lab.max);
      const breakEval = evaluateFunctionPlot(
        "custom_math",
        lab.breakingValue,
        lab.min,
        lab.max,
        lab.customStudentExpr,
        lab.customTrueExpr
      );
      expect(breakEval.divergesAtCurrent).toBe(true);
      // Ensure hardcoded (x + 3)^2 preset probe text never leaks into custom work
      expect(report.perturbationProbe.prompt).not.toContain("(2 + 3)");
      expect(report.perturbationProbe.actualTruth).not.toContain("(x + 3)");
    }
  });

  it("ALG-03 area model & CS-01 recursion stepper expose boundary divergence", () => {
    expect(evaluateAreaModel(0, 3).missingArea).toBe(0);
    expect(evaluateAreaModel(3, 3).missingArea).toBe(18);
    expect(evaluateTraceStepper("recursion_factorial", 3).diverges).toBe(false);
    expect(evaluateTraceStepper("recursion_factorial", 0).diverges).toBe(true);
  });
});

describe("Hybrid Pipeline, Server-Only Transfer Key Stripping & Content-Hash Cache", () => {
  it("strips server-only answer keys (isCorrect, feedback) from client DiagnosticReport", async () => {
    const r = await runHybridDiagnosis({
      presetId: "fragile-sqrt",
      domain: "algebra",
      problemPrompt: "Simplify √(x²)",
      studentWork: "√(x²) = x",
      studentFinalAnswer: "4",
    });
    for (const opt of r.transferChallenge.options) {
      expect(opt.isCorrect).toBeUndefined();
      expect(opt.feedback).toBeUndefined();
    }
    const manual = sanitizeChallengeForClient({
      prompt: "Check",
      instruction: "Pick",
      options: [{ id: "a", label: "Opt A", isCorrect: true, feedback: "Secret" }],
    });
    expect(manual.options[0].isCorrect).toBeUndefined();
    expect(manual.options[0].feedback).toBeUndefined();
  });

  it("keeps client-imported PRESET_REPORTS 100% free of isCorrect/feedback while SERVER_TRANSFER_KEYS covers all 12 schemas", () => {
    for (const preset of Object.values(PRESET_REPORTS)) {
      for (const opt of preset.transferChallenge.options) {
        expect(opt.isCorrect).toBeUndefined();
        expect(opt.feedback).toBeUndefined();
      }
    }
    for (const m of MISCONCEPTIONS) {
      const group = SERVER_TRANSFER_KEYS[m.code];
      expect(group).toBeDefined();
      const vals = Object.values(group);
      expect(vals.filter((v) => v.isCorrect).length).toBe(1);
    }
  });

  it("returns clean TRUE_MASTERY end-to-end through hybridPipeline with zero mismatched DAG/transfer artifacts", async () => {
    const res = await runHybridDiagnosis(
      {
        domain: "algebra",
        problemPrompt: "Simplify √(x²) for all real numbers x.",
        studentWork: "√(x²) = |x|",
        studentFinalAnswer: "|x|",
      },
      { useAi: false, bypassCache: true }
    );
    expect(res.verdict).toBe("TRUE_MASTERY");
    expect(res.executionMode).toBe("DETERMINISTIC_FALLBACK");
    expect(res.misconception.code).toBe("NONE");
    expect(res.misconception.rootPrerequisiteId).toBe("NONE");
    expect(res.misconception.affectedPath).toEqual([]);
    expect(res.transferChallenge.options).toEqual([]);
    expect(res.leakAudit.finalStatus).toBe("VERIFIED_ZERO_LEAK");
  });

  it("runs deterministic fallback cleanly, attaches custom_math plot, and hits cache on repeat", async () => {
    const req = {
      domain: "algebra" as const,
      problemPrompt: "Simplify -(x - 4)",
      studentWork: "Step 1: -(x - 4) = -x - 4",
      studentFinalAnswer: "-x - 4",
    };
    const r1 = await runHybridDiagnosis(req, { useAi: false });
    expect(r1.executionMode).toBe("DETERMINISTIC_FALLBACK");
    expect(r1.misconception.code).toBe("ALG-04");
    expect(r1.counterexampleLab.evaluatorKey).toBe("custom_math");
    expect(r1.leakAudit.canonicalAnswerProtected).toBe(true);

    const r2 = await runHybridDiagnosis(req, { useAi: false });
    expect(r2.executionMode).toBe("VERIFIED_CACHED_HYBRID");
    expect(r2.reportId).toBe(r1.reportId);
  });
});

describe("Verified 55-Case 4-Way Evaluation Benchmark Evidence", () => {
  it("verifies evidence/pedagogy-benchmark.json has 55 cases, 4 variants, 0.0% hybrid leak rate & valid specificity", () => {
    const file = path.join(process.cwd(), "evidence", "pedagogy-benchmark.json");
    expect(existsSync(file)).toBe(true);
    const report = JSON.parse(readFileSync(file, "utf8")) as BenchmarkReport;
    expect(report.status).toBe("VERIFIED_BENCHMARK_P75");
    expect(report.totalCases).toBe(55);
    expect(report.trueMasteryCases).toBe(10);
    expect(report.oodCases).toBe(5);
    expect(report.variants.length).toBe(4);
    const hybrid = report.variants.find((v) => v.id === "faultline-hybrid");
    const socratic = report.variants.find((v) => v.id === "socratic-llm");
    expect(hybrid).toBeDefined();
    expect(socratic).toBeDefined();
    expect(hybrid!.answerLeakRate).toBe(0);
    expect(hybrid!.trueMasterySpecificity).toBeGreaterThanOrEqual(90);
  });
});
