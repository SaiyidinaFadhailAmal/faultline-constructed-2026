import { safeEvalMath } from "@/engine/mathVerifier";
import type { CounterexampleLabConfig } from "@/lib/types";

export interface PlotPoint {
  x: number;
  studentY: number;
  trueY: number | null; // null represents an undefined removable hole
  diverges: boolean;
}

export interface PlotEvaluation {
  points: PlotPoint[];
  minY: number;
  maxY: number;
  currentStudentY: string;
  currentTrueY: string;
  divergesAtCurrent: boolean;
  verdictLine: string;
}

export interface AreaModelEvaluation {
  x: number;
  c: number;
  xSq: number;
  crossEach: number;
  cSq: number;
  studentArea: number;
  trueArea: number;
  missingArea: number;
}

export interface TraceFrame {
  step: number;
  label: string;
  stackState: string;
  heapOrReturn: string;
  status: "ok" | "warning" | "crash";
}

export interface TraceEvaluation {
  frames: TraceFrame[];
  studentPrediction: string;
  actualOutcome: string;
  diverges: boolean;
}

export function evaluateFunctionPlot(
  key: CounterexampleLabConfig["evaluatorKey"],
  currentX: number,
  min: number,
  max: number,
  customStudentExpr?: string,
  customTrueExpr?: string
): PlotEvaluation {
  const step = (max - min) / 40;
  const xs: number[] = [];
  for (let i = 0; i <= 40; i++) {
    xs.push(Number((min + i * step).toFixed(3)));
  }

  const evalAt = (x: number): { s: number; t: number | null } => {
    switch (key) {
      case "custom_math": {
        const sVal = customStudentExpr ? safeEvalMath(customStudentExpr, x) : null;
        const tVal = customTrueExpr ? safeEvalMath(customTrueExpr, x) : null;
        return { s: sVal ?? 0, t: tVal };
      }
      case "sqrt_x_sq":
        return { s: x, t: Math.abs(x) };
      case "removable_hole":
        return { s: x + 2, t: Math.abs(x - 2) < 0.08 ? null : x + 2 };
      case "chain_cubic":
        return {
          s: 3 * Math.pow(2 * x + 1, 2),
          t: 6 * Math.pow(2 * x + 1, 2),
        };
      case "neg_dist":
        return { s: -x - 4, t: -x + 4 };
      case "ineq_flip":
        return { s: -2 * x, t: 6 };
      case "limit_hole":
        return { s: x + 2, t: Math.abs(x - 2) < 0.08 ? null : x + 2 };
      case "deriv_vs_val":
        return { s: x * x - 4, t: 2 * x };
      default:
        return { s: x, t: Math.abs(x) };
    }
  };

  const checkDivergence = (x: number, s: number, t: number | null): boolean => {
    if (key === "ineq_flip") {
      // Original inequality is -2x < 6; contradiction occurs when -2x >= 6 (x <= -3)
      return t !== null && s >= t - 1e-6;
    }
    if (key === "deriv_vs_val") {
      // Contradiction occurs when height f(x) and slope f'(x) have strictly opposite signs
      return t !== null && ((s < -0.05 && t > 0.05) || (s > 0.05 && t < -0.05));
    }
    return t === null || Math.abs(s - t) > 0.05;
  };

  const points: PlotPoint[] = xs.map((x) => {
    const { s, t } = evalAt(x);
    const diverges = checkDivergence(x, s, t);
    return { x, studentY: s, trueY: t, diverges };
  });

  const allY = points.flatMap((p) => (p.trueY === null ? [p.studentY] : [p.studentY, p.trueY]));
  const rawMin = Math.min(...allY);
  const rawMax = Math.max(...allY);
  const pad = Math.max(1, (rawMax - rawMin) * 0.14);

  const cur = evalAt(currentX);
  const divergesAtCurrent = checkDivergence(currentX, cur.s, cur.t);

  const fmt = (n: number | null) =>
    n === null ? "UNDEFINED (0/0 hole)" : Number.isInteger(n) ? `${n}` : n.toFixed(2);

  let verdictLine = "Mental model agrees at this point — slide toward the boundary to break it.";
  if (key === "ineq_flip") {
    verdictLine = divergesAtCurrent
      ? `CONTRADICTION at x = ${currentX}: −2(${currentX}) = ${fmt(cur.s)} fails < 6 (violates original inequality).`
      : `VALID at x = ${currentX}: −2(${currentX}) = ${fmt(cur.s)} < 6 holds here — slide left past x = −3 to break x < −3.`;
  } else if (key === "deriv_vs_val") {
    verdictLine = divergesAtCurrent
      ? `CONTRADICTION at x = ${currentX}: height f(${currentX}) = ${fmt(cur.s)} and slope f'(${currentX}) = ${fmt(cur.t)} have opposite signs!`
      : `MASKS FLAW at x = ${currentX}: f(${currentX}) = ${fmt(cur.s)} and f'(${currentX}) = ${fmt(cur.t)} share the same sign — slide into (0, 2).`;
  } else if (key === "sqrt_x_sq" && divergesAtCurrent) {
    verdictLine = `CONTRADICTION at x = ${currentX}: student rule gives ${fmt(cur.s)}, but √((${currentX})²) = ${fmt(cur.t)}.`;
  } else if ((key === "removable_hole" || key === "limit_hole") && divergesAtCurrent) {
    verdictLine = `DOMAIN BREACH at x = 2: student gives 4, but (2²−4)/(2−2) = 0/0 is UNDEFINED.`;
  } else if (key === "chain_cubic" && divergesAtCurrent) {
    verdictLine = `2× SLOPE DEFICIT at x = ${currentX}: student predicts ${fmt(cur.s)}, true numeric slope is ${fmt(cur.t)}.`;
  } else if (key === "neg_dist" && divergesAtCurrent) {
    verdictLine = `SIGN DISCREPANCY at x = ${currentX}: −(${currentX} − 4) is ${fmt(cur.t)}, not ${fmt(cur.s)}.`;
  } else if (divergesAtCurrent) {
    verdictLine = `DIVERGENCE at x = ${currentX}: student ${fmt(cur.s)} vs true ${fmt(cur.t)}.`;
  }

  return {
    points,
    minY: rawMin - pad,
    maxY: rawMax + pad,
    currentStudentY: fmt(cur.s),
    currentTrueY: fmt(cur.t),
    divergesAtCurrent,
    verdictLine,
  };
}

export function evaluateAreaModel(x: number, c = 3): AreaModelEvaluation {
  const xSq = x * x;
  const crossEach = x * c;
  const cSq = c * c;
  const studentArea = xSq + cSq;
  const trueArea = (x + c) * (x + c);
  return {
    x,
    c,
    xSq,
    crossEach,
    cSq,
    studentArea,
    trueArea,
    missingArea: trueArea - studentArea,
  };
}

export function evaluateTraceStepper(
  key: CounterexampleLabConfig["evaluatorKey"],
  val: number
): TraceEvaluation {
  if (key === "recursion_factorial") {
    if (val >= 1) {
      const frames: TraceFrame[] = [];
      let prod = 1;
      for (let k = val; k >= 1; k--) {
        prod *= k;
        frames.push({
          step: val - k + 1,
          label: `fact(${k})`,
          stackState: `n === 1 ? ${k === 1 ? "TRUE → base return 1" : `false → call fact(${k - 1})`}`,
          heapOrReturn: k === 1 ? "returns 1" : `waits for ${k} * fact(${k - 1})`,
          status: "ok",
        });
      }
      return {
        frames,
        studentPrediction: `Returns ${prod}`,
        actualOutcome: `Returns ${prod} (masks missing n = 0 guard!)`,
        diverges: false,
      };
    }

    return {
      frames: [
        { step: 1, label: "fact(0)", stackState: "0 === 1 ? FALSE (missed base!)", heapOrReturn: "pushes fact(-1)", status: "warning" },
        { step: 2, label: "fact(-1)", stackState: "-1 === 1 ? FALSE", heapOrReturn: "pushes fact(-2)", status: "warning" },
        { step: 3, label: "fact(-2)", stackState: "-2 === 1 ? FALSE", heapOrReturn: "pushes fact(-3)", status: "warning" },
        { step: 4, label: "fact(-3)", stackState: "-3 === 1 ? FALSE", heapOrReturn: "… infinite descent …", status: "crash" },
        { step: 5, label: "STACK LIMIT", stackState: "10,000+ frames", heapOrReturn: "RangeError: Maximum call stack size exceeded", status: "crash" },
      ],
      studentPrediction: "Returns 1 (since 0! = 1)",
      actualOutcome: "CRASH — RangeError: Stack Overflow",
      diverges: true,
    };
  }

  if (key === "off_by_one") {
    const arr = [10, 20, 30];
    const limit = Math.max(1, Math.min(4, Math.round(val)));
    const frames: TraceFrame[] = [];
    for (let i = 0; i < limit; i++) {
      const oob = i >= arr.length;
      frames.push({
        step: i + 1,
        label: `iter i = ${i}`,
        stackState: `i <= arr.length (${i} <= 3) → true`,
        heapOrReturn: oob ? `arr[${i}] === undefined → sum becomes NaN!` : `reads arr[${i}] = ${arr[i]}`,
        status: oob ? "crash" : "ok",
      });
    }
    const crashes = limit > arr.length;
    return {
      frames,
      studentPrediction: "Reads last valid item cleanly",
      actualOutcome: crashes
        ? "NaN corruption — index 3 is past last valid slot [0..2]"
        : "Still inside valid range [0..2] (masks <= bug)",
      diverges: crashes,
    };
  }

  if (key === "scope_shadow") {
    const triggerBranch = val >= 1;
    const frames: TraceFrame[] = [
      { step: 1, label: "let total = 10", stackState: "outer.total = 10", heapOrReturn: "Outer scope allocated", status: "ok" },
      ...(triggerBranch
        ? [
            { step: 2, label: "if (bonus) { let total = 25; }", stackState: "inner.total = 25 (SHADOWS outer)", heapOrReturn: "outer.total stays 10!", status: "warning" as const },
            { step: 3, label: "return total", stackState: "inner frame popped", heapOrReturn: "Returns outer.total (unchanged!)", status: "crash" as const },
          ]
        : [
            { step: 2, label: "if (false) { ... }", stackState: "branch skipped", heapOrReturn: "Returns 10 (hides shadowing bug)", status: "ok" as const },
          ]),
    ];
    return {
      frames,
      studentPrediction: triggerBranch ? "Outer total updated by inner branch" : "Returns 10",
      actualOutcome: triggerBranch
        ? "Shadowed variable discarded — outer total never mutated"
        : "Branch not entered yet (masks scope bug)",
      diverges: triggerBranch,
    };
  }

  // Reference aliasing (`ref_aliasing`) — uses an isomorphic sandbox array [5, 8, 12, 19]
  // so learners observe shared heap mutation empirically without leaking the original problem's answer (3).
  const extraPushes = Math.max(0, Math.round(val));
  const items = [5, 8, 12, 19];
  const frames: TraceFrame[] = [
    {
      step: 1,
      label: "const s1 = [5, 8, 12, 19]",
      stackState: "s1 → 0xA1",
      heapOrReturn: "Heap@0xA1 = [5, 8, 12, 19] (len 4)",
      status: "ok",
    },
    {
      step: 2,
      label: "const s2 = s1",
      stackState: "s1 → 0xA1 | s2 → 0xA1",
      heapOrReturn: "Heap@0xA1 shared (ALIASED!)",
      status: "warning",
    },
  ];
  for (let i = 1; i <= extraPushes; i++) {
    const pushed = 20 + i * 5;
    items.push(pushed);
    frames.push({
      step: 2 + i,
      label: `s2.push(${pushed})`,
      stackState: "s1 → 0xA1 | s2 → 0xA1",
      heapOrReturn: `Heap@0xA1 = [${items.join(", ")}] (s1.length → ${items.length})`,
      status: "crash",
    });
  }

  return {
    frames,
    studentPrediction: "s1.length stays 4 (assumes deep copy)",
    actualOutcome:
      extraPushes === 0
        ? "s1.length === 4 (no mutation pushed yet — masks aliasing)"
        : `s1.length jumped to ${items.length} — shared heap mutated via s2!`,
    diverges: extraPushes > 0,
  };
}
