export type DomainType = "algebra" | "calculus" | "cs_logic";

export type DiagnosticVerdict = "TRUE_MASTERY" | "FRAGILE_RIGHT" | "MISCONCEPTION";

export type StepStatus = "valid" | "diverged" | "fragile_assumption";

export interface StepAnalysisItem {
  lineNumber: number;
  expression: string;
  status: StepStatus;
  annotation: string;
}

export interface PerturbationProbe {
  active: boolean;
  headline: string;
  prompt: string;
  initialCaseLabel: string;
  initialResult: string;
  boundaryInputLabel: string;
  studentRulePredicts: string;
  actualTruth: string;
  options: {
    id: string;
    label: string;
    revealsFragility: boolean;
    outcomeNote: string;
  }[];
}

export interface PrerequisiteNode {
  id: string;
  label: string;
  shortLabel: string;
  domain: "math" | "cs";
  tier: 1 | 2 | 3 | 4;
  x: number;
  y: number;
  summary: string;
}

export interface PrerequisiteEdge {
  from: string;
  to: string;
}

export interface MisconceptionSchema {
  code: string;
  name: string;
  domain: DomainType;
  category: "FRAGILE_RIGHT" | "MISCONCEPTION";
  literatureRef: string;
  summary: string;
  surfaceNodeId: string;
  rootPrerequisiteId: string;
  affectedPath: string[];
  counterexampleKind: "function_plot" | "area_model" | "trace_stepper";
}

export interface CounterexampleLabConfig {
  kind: "function_plot" | "area_model" | "trace_stepper";
  title: string;
  caption: string;
  sliderLabel: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  breakingValue: number;
  studentFormulaLabel: string;
  trueFormulaLabel: string;
  /** Optional dynamic expressions parsed via mathjs for custom user problems */
  customStudentExpr?: string;
  customTrueExpr?: string;
  /** Function identifier evaluated cleanly on client/server without unsafe eval */
  evaluatorKey:
    | "sqrt_x_sq"
    | "removable_hole"
    | "binomial_sq"
    | "chain_cubic"
    | "recursion_factorial"
    | "ref_aliasing"
    | "off_by_one"
    | "neg_dist"
    | "ineq_flip"
    | "limit_hole"
    | "deriv_vs_val"
    | "scope_shadow"
    | "custom_math";
}

export interface SocraticHintTier {
  tier: 1 | 2 | 3;
  label: string;
  prompt: string;
}

export interface MicroTransferChallenge {
  prompt: string;
  instruction: string;
  options: {
    id: string;
    label: string;
    /** Optional on server fixtures; stripped before sending to client so answer key stays server-side */
    isCorrect?: boolean;
    feedback?: string;
  }[];
}

export interface LeakAuditTelemetry {
  checksRun: number;
  blockedLeaks: number;
  finalStatus: "VERIFIED_ZERO_LEAK" | "REWRITTEN_ZERO_LEAK";
  canonicalAnswerProtected: boolean;
}

export interface DiagnosticReport {
  reportId: string;
  presetId?: string;
  title: string;
  domain: DomainType;
  verdict: DiagnosticVerdict;
  executionMode: "MOCK_PREVIEW" | "VERIFIED_CACHED_HYBRID" | "LIVE_HYBRID" | "DETERMINISTIC_FALLBACK";
  latencyMs: number;
  problemPrompt: string;
  studentWork: string;
  studentFinalAnswer: string;
  steps: StepAnalysisItem[];
  perturbationProbe: PerturbationProbe;
  misconception: MisconceptionSchema;
  counterexampleLab: CounterexampleLabConfig;
  socraticHints: SocraticHintTier[];
  transferChallenge: MicroTransferChallenge;
  leakAudit: LeakAuditTelemetry;
  /** Never shown to student directly; only used server-side / by LeakGuard tests */
  protectedAnswerHash: string;
}

export interface DiagnoseRequest {
  presetId?: string;
  domain: DomainType;
  problemPrompt: string;
  studentWork: string;
  studentFinalAnswer: string;
}

export interface TransferVerifyRequest {
  reportId: string;
  misconceptionCode: string;
  selectedOptionId: string;
}

export interface TransferVerifyResponse {
  passed: boolean;
  newVerdict: DiagnosticVerdict;
  feedback: string;
  leakAudit: LeakAuditTelemetry;
}

export interface AblationVariantRow {
  id: string;
  name: string;
  shortName: string;
  fragileRightRecall: number;
  misconceptionMacroF1: number;
  upstreamPrereqAccuracy: number;
  trueMasterySpecificity?: number;
  answerLeakRate: number;
  p50LatencyMs: number;
  p95LatencyMs?: number;
  notes: string;
}

export interface FailureModeCase {
  id: string;
  title: string;
  category: string;
  observedFailure: string;
  plannedMitigation: string;
}

export interface BenchmarkReport {
  status: "PREVIEW_MOCK_P5" | "VERIFIED_BENCHMARK_P75";
  generatedAt: string;
  datasetPath: string;
  totalCases: number;
  wrongStepCases: number;
  fragileRightCases: number;
  trueMasteryCases?: number;
  oodCases?: number;
  variants: AblationVariantRow[];
  failureModes: FailureModeCase[];
}
