import type {
  MisconceptionSchema,
  PrerequisiteEdge,
  PrerequisiteNode,
} from "@/lib/types";

/**
 * 28-Node Deterministic Prerequisite Knowledge Graph (DAG)
 * - 18 Math Foundations (Algebra & Calculus) nodes: N01..N18
 * - 10 CS Logic & Execution Mental Model nodes: C01..C10
 * Clean integer coordinates designed for a 760x392 stage (136x38 nodes, zero edge-box overlaps).
 */
export const PREREQ_NODES: PrerequisiteNode[] = [
  // --- MATH SUBGRAPH (18 nodes, 4 tiers left-to-right) ---
  // Tier 1: Foundations (x=88)
  { id: "N01", label: "Signed Numbers & Magnitude", shortLabel: "Signed Mag.", domain: "math", tier: 1, x: 88, y: 68, summary: "Sign polarity, negation, and distance from zero." },
  { id: "N02", label: "Distributive Law", shortLabel: "Distributive", domain: "math", tier: 1, x: 88, y: 140, summary: "Multiplication distributes over addition: a(b+c) = ab + ac." },
  { id: "N03", label: "Zero-Division Constraint", shortLabel: "Zero Div.", domain: "math", tier: 1, x: 88, y: 212, summary: "Division by zero is undefined; denominators restrict valid inputs." },
  { id: "N04", label: "Function Domain & Mapping", shortLabel: "Domain Map", domain: "math", tier: 1, x: 88, y: 284, summary: "A function pairs every valid input domain value with one output." },
  { id: "N05", label: "Principal Root Definition", shortLabel: "Principal √", domain: "math", tier: 1, x: 88, y: 354, summary: "The radical symbol √u denotes the non-negative square root." },

  // Tier 2: Core Algebraic Structure (x=278)
  { id: "N12", label: "Inequality Polarity", shortLabel: "Inequality ±", domain: "math", tier: 2, x: 278, y: 68, summary: "Multiplying or dividing an inequality by a negative reverses order." },
  { id: "N06", label: "Binomial Area Geometry", shortLabel: "Binomial Area", domain: "math", tier: 2, x: 278, y: 140, summary: "(a+b)² includes cross-product area 2ab, not just a²+b²." },
  { id: "N10", label: "Linear vs Nonlinear Ops", shortLabel: "Nonlinearity", domain: "math", tier: 2, x: 278, y: 212, summary: "Most operators (powers, roots, sin) do NOT satisfy f(a+b)=f(a)+f(b)." },
  { id: "N08", label: "Factoring & Equivalence", shortLabel: "Factoring", domain: "math", tier: 2, x: 278, y: 284, summary: "Algebraic identity preserves domain unless explicitly restricted." },
  { id: "N07", label: "Piecewise & Absolute Value", shortLabel: "Piecewise |x|", domain: "math", tier: 2, x: 278, y: 354, summary: "√(x²) = |x|, splitting into x (x≥0) and -x (x<0)." },

  // Tier 3: Functions & Pre-Calculus Bridge (x=474)
  { id: "N09", label: "Rational Holes & Domain", shortLabel: "Removable Hole", domain: "math", tier: 3, x: 474, y: 84, summary: "Cancelling (x-c)/(x-c) requires x ≠ c; the hole remains in the domain." },
  { id: "N13", label: "Neighborhoods (x → c)", shortLabel: "Neighborhood", domain: "math", tier: 3, x: 474, y: 164, summary: "Behavior near c is independent of the exact point value f(c)." },
  { id: "N11", label: "Function Composition", shortLabel: "Composition", domain: "math", tier: 3, x: 474, y: 248, summary: "Nested dependency f(g(x)) transforms input through inner rate first." },
  { id: "N15", label: "Instantaneous Slope f'(x)", shortLabel: "Tangent Slope", domain: "math", tier: 3, x: 474, y: 332, summary: "Derivative measures rate of change, not the height of f(x)." },

  // Tier 4: Calculus Concepts (x=668)
  { id: "N14", label: "Limit vs Point Value", shortLabel: "Limit ≠ f(c)", domain: "math", tier: 4, x: 668, y: 96, summary: "lim_{x→c} f(x) can exist even when f(c) is undefined or jumped." },
  { id: "N16", label: "Chain Rule Scaling", shortLabel: "Chain Rule", domain: "math", tier: 4, x: 668, y: 186, summary: "d/dx f(g(x)) multiplies outer derivative by inner derivative g'(x)." },
  { id: "N17", label: "Derivative Sign vs Height", shortLabel: "f'(x) vs f(x)", domain: "math", tier: 4, x: 668, y: 272, summary: "Increasing means f'(x) > 0, even where f(x) < 0." },
  { id: "N18", label: "Signed Area Accumulation", shortLabel: "Signed Area", domain: "math", tier: 4, x: 668, y: 348, summary: "Definite integrals accumulate signed area (negative below axis)." },

  // --- CS LOGIC SUBGRAPH (10 nodes, 4 tiers left-to-right) ---
  { id: "C01", label: "Value vs Reference Memory", shortLabel: "Val vs Ref", domain: "cs", tier: 1, x: 92, y: 80, summary: "Primitives copy by value; arrays/objects copy a heap pointer." },
  { id: "C02", label: "Boolean Short-Circuit", shortLabel: "Short-Circuit", domain: "cs", tier: 1, x: 92, y: 212, summary: "&& and || stop evaluating once outcome is determined." },
  { id: "C03", label: "0-Indexed Half-Open [0,n)", shortLabel: "0-Index [0,n)", domain: "cs", tier: 1, x: 92, y: 308, summary: "An array of length n has valid indices 0 through n-1." },

  { id: "C04", label: "Lexical Block Scope", shortLabel: "Block Scope", domain: "cs", tier: 2, x: 282, y: 148, summary: "Inner let/const declarations shadow outer variables instead of mutating." },
  { id: "C05", label: "Loop Invariants & Guards", shortLabel: "Loop Invariant", domain: "cs", tier: 2, x: 282, y: 236, summary: "Conditions must remain true across entry, step, and exit boundaries." },
  { id: "C07", label: "Call Stack & Unwinding", shortLabel: "Call Stack", domain: "cs", tier: 2, x: 282, y: 324, summary: "Each recursive call pushes a fresh frame until a base case returns." },

  { id: "C06", label: "Mutable Object Aliasing", shortLabel: "Ref Aliasing", domain: "cs", tier: 3, x: 476, y: 80, summary: "Mutating an aliased reference silently changes every variable pointing to it." },
  { id: "C09", label: "Off-by-One Boundary", shortLabel: "Off-by-One", domain: "cs", tier: 3, x: 476, y: 224, summary: "Using <= length reads index n (undefined) on the final iteration." },
  { id: "C08", label: "Recursion Base & Shrinking", shortLabel: "Base Case", domain: "cs", tier: 3, x: 476, y: 324, summary: "Every valid input (including 0/empty) must hit a terminating base case." },

  { id: "C10", label: "Pure vs Side-Effect State", shortLabel: "State Safety", domain: "cs", tier: 4, x: 668, y: 188, summary: "Reasoning about state transitions without unintended mutation or divergence." },
];

export const PREREQ_EDGES: PrerequisiteEdge[] = [
  // Math edges (clean directed DAG — zero edge-box collisions)
  { from: "N01", to: "N02" },
  { from: "N01", to: "N12" },
  { from: "N01", to: "N07" },
  { from: "N05", to: "N07" },
  { from: "N02", to: "N06" },
  { from: "N02", to: "N10" },
  { from: "N06", to: "N10" },
  { from: "N03", to: "N08" },
  { from: "N04", to: "N08" },
  { from: "N08", to: "N09" },
  { from: "N04", to: "N11" },
  { from: "N04", to: "N15" },
  { from: "N09", to: "N13" },
  { from: "N09", to: "N14" },
  { from: "N13", to: "N14" },
  { from: "N11", to: "N16" },
  { from: "N15", to: "N16" },
  { from: "N15", to: "N17" },
  { from: "N15", to: "N18" },
  // CS edges
  { from: "C01", to: "C06" },
  { from: "C06", to: "C10" },
  { from: "C04", to: "C10" },
  { from: "C02", to: "C05" },
  { from: "C03", to: "C05" },
  { from: "C05", to: "C09" },
  { from: "C09", to: "C10" },
  { from: "C07", to: "C08" },
  { from: "C05", to: "C08" },
  { from: "C08", to: "C10" },
];

/**
 * 12 Literature-Grounded Cognitive Misconceptions (8 Math + 4 CS)
 * Every affectedPath is a strictly valid directed path in PREREQ_EDGES from rootPrerequisiteId -> surfaceNodeId.
 */
export const MISCONCEPTIONS: MisconceptionSchema[] = [
  {
    code: "ALG-01",
    name: "Principal Root / Absolute-Value Blindness",
    domain: "algebra",
    category: "FRAGILE_RIGHT",
    literatureRef: "Tall & Vinner (1981), Concept Image vs. Concept Definition",
    summary: "Treats √(x²) as identically x. Produces the right number for every x ≥ 0, masking a broken mental model whenever x < 0.",
    surfaceNodeId: "N07",
    rootPrerequisiteId: "N05",
    affectedPath: ["N05", "N07"],
    counterexampleKind: "function_plot",
  },
  {
    code: "ALG-02",
    name: "Domain-Blind Cancellation",
    domain: "algebra",
    category: "FRAGILE_RIGHT",
    literatureRef: "Booth et al. (2014), Algebra Misconceptions Taxonomy",
    summary: "Cancels (x−2)/(x−2) into 1 everywhere. Numerically correct at x = 5, but silently erases the undefined hole at x = 2.",
    surfaceNodeId: "N09",
    rootPrerequisiteId: "N03",
    affectedPath: ["N03", "N08", "N09"],
    counterexampleKind: "function_plot",
  },
  {
    code: "ALG-03",
    name: "Freshman's Dream (Linearity Overgeneralization)",
    domain: "algebra",
    category: "MISCONCEPTION",
    literatureRef: "Booth et al. (2014), Structural Overgeneralization",
    summary: "Distributes exponents across addition as (x+3)² = x² + 9, omitting the geometric cross-term rectangles.",
    surfaceNodeId: "N10",
    rootPrerequisiteId: "N02",
    affectedPath: ["N02", "N06", "N10"],
    counterexampleKind: "area_model",
  },
  {
    code: "ALG-04",
    name: "Negative Sign Distribution Drop",
    domain: "algebra",
    category: "MISCONCEPTION",
    literatureRef: "Booth et al. (2014), Negative Sign Errors in Algebra",
    summary: "Applies leading minus only to the first term inside parentheses: −(x − 4) → −x − 4.",
    surfaceNodeId: "N02",
    rootPrerequisiteId: "N01",
    affectedPath: ["N01", "N02"],
    counterexampleKind: "function_plot",
  },
  {
    code: "ALG-05",
    name: "Inequality Polarity Blindness",
    domain: "algebra",
    category: "MISCONCEPTION",
    literatureRef: "Kieran (2007), Learning & Teaching Algebra",
    summary: "Divides both sides of −2x < 6 by −2 without reversing the inequality direction.",
    surfaceNodeId: "N12",
    rootPrerequisiteId: "N01",
    affectedPath: ["N01", "N12"],
    counterexampleKind: "function_plot",
  },
  {
    code: "CALC-01",
    name: "Limit-Equals-Point-Value Fallacy",
    domain: "calculus",
    category: "FRAGILE_RIGHT",
    literatureRef: "Tall & Vinner (1981), Limit Concept Image Conflicts",
    summary: "Substitutes x = c directly to compute limits; gets the right number on continuous functions, then claims the limit fails when f(c) has a hole.",
    surfaceNodeId: "N14",
    rootPrerequisiteId: "N09",
    affectedPath: ["N09", "N13", "N14"],
    counterexampleKind: "function_plot",
  },
  {
    code: "CALC-02",
    name: "Chain-Rule Inner Rate Drop",
    domain: "calculus",
    category: "MISCONCEPTION",
    literatureRef: "Orton (1983), Students' Understanding of Differentiation",
    summary: "Applies power rule to (2x+1)³ as 3(2x+1)² while forgetting to multiply by the inner derivative g'(x) = 2.",
    surfaceNodeId: "N16",
    rootPrerequisiteId: "N04",
    affectedPath: ["N04", "N11", "N16"],
    counterexampleKind: "function_plot",
  },
  {
    code: "CALC-03",
    name: "Derivative Height vs. Slope Confusion",
    domain: "calculus",
    category: "MISCONCEPTION",
    literatureRef: "Tall & Vinner (1981), Visual Calculus Misconceptions",
    summary: "Confuses positive function output f(x) > 0 with positive rate of change f'(x) > 0.",
    surfaceNodeId: "N17",
    rootPrerequisiteId: "N15",
    affectedPath: ["N15", "N17"],
    counterexampleKind: "function_plot",
  },
  {
    code: "CS-01",
    name: "Base-Case Amnesia (Happy-Path Recursion)",
    domain: "cs_logic",
    category: "FRAGILE_RIGHT",
    literatureRef: "Sorva (2013), Notional Machines & CS1 Misconceptions",
    summary: "Writes base case n === 1 instead of n <= 1. Returns the right answer for n = 3 and n = 5, but stack-overflows on boundary n = 0.",
    surfaceNodeId: "C08",
    rootPrerequisiteId: "C07",
    affectedPath: ["C07", "C08"],
    counterexampleKind: "trace_stepper",
  },
  {
    code: "CS-02",
    name: "Reference-Aliasing Illusion",
    domain: "cs_logic",
    category: "MISCONCEPTION",
    literatureRef: "Sorva (2013), Memory & Reference Mental Models",
    summary: "Assumes copy = scores duplicates the array in memory, failing to anticipate that copy.push(100) mutates scores too.",
    surfaceNodeId: "C06",
    rootPrerequisiteId: "C01",
    affectedPath: ["C01", "C06"],
    counterexampleKind: "trace_stepper",
  },
  {
    code: "CS-03",
    name: "Off-by-One Inclusive Boundary Illusion",
    domain: "cs_logic",
    category: "MISCONCEPTION",
    literatureRef: "Sorva (2013), Loop & Indexing Misconceptions",
    summary: "Iterates i <= arr.length expecting the last valid item at arr[arr.length], causing NaN/undefined corruption on the final step.",
    surfaceNodeId: "C09",
    rootPrerequisiteId: "C03",
    affectedPath: ["C03", "C05", "C09"],
    counterexampleKind: "trace_stepper",
  },
  {
    code: "CS-04",
    name: "Lexical Scope Shadowing Trap",
    domain: "cs_logic",
    category: "FRAGILE_RIGHT",
    literatureRef: "Kaczmarczyk et al. (2010), CS1 Conceptual Misconceptions",
    summary: "Re-declares let total = 25 inside a branch, leaving the outer accumulator untouched while passing trivial single-path checks.",
    surfaceNodeId: "C10",
    rootPrerequisiteId: "C04",
    affectedPath: ["C04", "C10"],
    counterexampleKind: "trace_stepper",
  },
];

export function getMisconceptionByCode(code: string): MisconceptionSchema {
  return MISCONCEPTIONS.find((m) => m.code === code) ?? MISCONCEPTIONS[0];
}

/**
 * Deterministic BFS shortest directed path distance from rootId to surfaceId on PREREQ_EDGES.
 */
export function computeUpstreamHops(rootId: string, surfaceId: string): number {
  if (rootId === surfaceId) return 0;
  const adj = new Map<string, string[]>();
  for (const e of PREREQ_EDGES) {
    const list = adj.get(e.from) ?? [];
    list.push(e.to);
    adj.set(e.from, list);
  }
  const visited = new Set<string>([rootId]);
  const queue: [string, number][] = [[rootId, 0]];
  while (queue.length > 0) {
    const [curr, dist] = queue.shift()!;
    for (const next of adj.get(curr) ?? []) {
      if (next === surfaceId) return dist + 1;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([next, dist + 1]);
      }
    }
  }
  return 1;
}
