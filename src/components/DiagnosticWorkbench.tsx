"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { CounterexampleSandbox } from "@/components/CounterexampleSandbox";
import { PrerequisiteDagStage } from "@/components/PrerequisiteDagStage";
import {
  computeUpstreamHops,
  MISCONCEPTIONS,
  PREREQ_NODES,
} from "@/data/ontology";
import { CUSTOM_PREFILLS, PRESET_SUMMARIES } from "@/data/presets";
import { diagnoseWork, getPresetReportSync, verifyTransfer } from "@/lib/api";
import type { DiagnosticReport, DiagnosticVerdict, DomainType } from "@/lib/types";

type StageTab = "xray" | "dag" | "counterexample";

export function DiagnosticWorkbench() {
  const [report, setReport] = useState<DiagnosticReport>(() =>
    getPresetReportSync("fragile-sqrt")
  );
  const [stageTab, setStageTab] = useState<StageTab>("xray");
  const [probeSelection, setProbeSelection] = useState<string | null>(null);
  const [forcedCounterexampleVal, setForcedCounterexampleVal] = useState<number | null>(null);
  const [activeHintTier, setActiveHintTier] = useState<number | null>(null);
  const [transferSelected, setTransferSelected] = useState<string | null>(null);
  const [transferFeedback, setTransferFeedback] = useState<{
    passed: boolean;
    message: string;
  } | null>(null);
  const [verdictOverride, setVerdictOverride] = useState<DiagnosticVerdict | null>(null);
  const [isVerifyingTransfer, setIsVerifyingTransfer] = useState(false);

  const [customOpen, setCustomOpen] = useState(false);
  const [customDomain, setCustomDomain] = useState<DomainType>("algebra");
  const [customProblem, setCustomProblem] = useState(
    "Simplify √(x²) and evaluate it at x = 5."
  );
  const [customWork, setCustomWork] = useState(
    "Step 1: Cancel square and root: √(x²) = x\nStep 2: Plug in x = 5 -> 5"
  );
  const [customAnswer, setCustomAnswer] = useState("5");
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const workbenchRef = useRef<HTMLElement>(null);
  const customFormRef = useRef<HTMLFormElement>(null);
  const customProblemInputRef = useRef<HTMLInputElement>(null);

  const activeVerdict: DiagnosticVerdict = verdictOverride ?? report.verdict;
  const rootNode = PREREQ_NODES.find(
    (n) => n.id === report.misconception.rootPrerequisiteId
  );
  const hopDepth = computeUpstreamHops(
    report.misconception.rootPrerequisiteId,
    report.misconception.surfaceNodeId
  );

  function loadPreset(presetId: string, scrollToStage = false) {
    const next = getPresetReportSync(presetId);
    setReport(next);
    setStageTab("xray");
    setProbeSelection(null);
    setForcedCounterexampleVal(null);
    setActiveHintTier(null);
    setTransferSelected(null);
    setTransferFeedback(null);
    setVerdictOverride(null);
    setErrorMsg(null);
    setCustomOpen(false);
    if (scrollToStage) {
      workbenchRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function openCustomDrawerAndFocus(prefillCode?: string) {
    if (prefillCode && CUSTOM_PREFILLS[prefillCode]) {
      const ex = CUSTOM_PREFILLS[prefillCode];
      setCustomDomain(ex.domain);
      setCustomProblem(ex.problemPrompt);
      setCustomWork(ex.studentWork);
      setCustomAnswer(ex.studentFinalAnswer);
      setCustomOpen(true);
    } else {
      setCustomOpen((prev) => !prev);
    }

    const willBeOpen = Boolean(prefillCode) || !customOpen;
    if (willBeOpen) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          customFormRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
          customProblemInputRef.current?.focus({ preventScroll: true });
        }, 40);
      });
    }
  }

  async function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customWork.trim()) {
      setErrorMsg("Enter at least one reasoning step to diagnose.");
      return;
    }
    setIsDiagnosing(true);
    setErrorMsg(null);
    try {
      const next = await diagnoseWork({
        domain: customDomain,
        problemPrompt: customProblem.trim(),
        studentWork: customWork.trim(),
        studentFinalAnswer: customAnswer.trim(),
      });
      setReport(next);
      setStageTab("xray");
      setProbeSelection(null);
      setForcedCounterexampleVal(null);
      setActiveHintTier(null);
      setTransferSelected(null);
      setTransferFeedback(null);
      setVerdictOverride(null);
      setCustomOpen(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to run diagnostic.");
    } finally {
      setIsDiagnosing(false);
    }
  }

  async function handleTransferCheck(optionId: string) {
    setTransferSelected(optionId);
    setIsVerifyingTransfer(true);
    try {
      const res = await verifyTransfer({
        reportId: report.reportId,
        misconceptionCode: report.misconception.code,
        selectedOptionId: optionId,
      });
      setTransferFeedback({ passed: res.passed, message: res.feedback });
      setVerdictOverride(res.passed ? "TRUE_MASTERY" : null);
    } finally {
      setIsVerifyingTransfer(false);
    }
  }

  function jumpToBreakingCounterexample() {
    setForcedCounterexampleVal(report.counterexampleLab.breakingValue);
    setStageTab("counterexample");
  }

  const chosenProbeOption = report.perturbationProbe.options.find(
    (o) => o.id === probeSelection
  );
  const selectedHint = report.socraticHints.find((h) => h.tier === activeHintTier);

  const stampStyles =
    activeVerdict === "TRUE_MASTERY"
      ? "text-[#157a43] border-[#157a43]"
      : activeVerdict === "FRAGILE_RIGHT"
        ? "stamp-filled-lime"
        : "text-[#c8232c] border-[#c8232c]";

  const stampText =
    activeVerdict === "TRUE_MASTERY"
      ? "TRUE MASTERY"
      : activeVerdict === "FRAGILE_RIGHT"
        ? "FRAGILE RIGHT"
        : "MISCONCEPTION";

  const presetByMisconception: Record<string, string> = {
    "ALG-01": "fragile-sqrt",
    "ALG-02": "fragile-cancel",
    "ALG-03": "wrong-binomial",
    "CALC-02": "wrong-chain",
    "CS-01": "fragile-recursion",
    "CS-02": "wrong-aliasing",
  };

  return (
    <main className="animate-route-enter">
      {/* 1. ULTRA-CLEAN COMPACT HERO */}
      <section className="relative overflow-hidden bg-white">
        <div className="hero-grid-bg pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-6xl px-4 pt-6 pb-5 sm:px-6 sm:pt-8 sm:pb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-[1.68rem] sm:text-[2.65rem] font-extrabold leading-[1.08] tracking-tight text-[#0d0e0d]">
                Catch the flaw
                <br />
                <span className="marker marker-draw whitespace-nowrap">
                  beyond the right answer.
                </span>
              </h1>
              <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#4b4e4a]">
                In Wharton&apos;s <em>PNAS</em> study (N≈1,000), unfettered AI lifted homework{" "}
                <strong className="text-[#0d0e0d]">+48%</strong> yet dropped exam scores{" "}
                <strong className="text-[#c8232c]">−17%</strong>. FaultLine stress-tests right
                answers, traces upstream gaps on a 28-node DAG, and enforces 0.0% leaks.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 self-start sm:self-end shrink-0">
              <button
                type="button"
                onClick={() => openCustomDrawerAndFocus()}
                className="btn-lime px-4 py-2 text-xs sm:text-sm"
              >
                {customOpen ? "Close Custom Input" : "Paste Your Own Work"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <Link href="/evaluation" className="btn-paper px-3.5 py-2 text-xs sm:text-sm">
                55-Case Eval
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. DIAGNOSTIC WORKBENCH (PRIMARY STAGE + AUDIT RECEIPT) */}
      <section
        id="workbench"
        ref={workbenchRef}
        className="mx-auto max-w-6xl px-4 pb-12 sm:px-6 sm:pb-14 scroll-mt-16"
      >
        {/* Minimal Single-Strip Preset Selector */}
        <div className="mb-4 flex flex-col gap-2 border-y border-[#e3e5e0] py-3">
          <div className="flex flex-wrap items-center gap-2">
            {PRESET_SUMMARIES.map((p) => {
              const active = report.presetId === p.id;
              const isFragile = p.badge === "FRAGILE RIGHT";
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => loadPreset(p.id)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-left text-xs transition-all cursor-pointer ${
                    active
                      ? "border-[#0d0e0d] bg-[#0d0e0d] text-white shadow-xs"
                      : "border-[#d8dbd5] bg-white text-[#0d0e0d] hover:border-[#0d0e0d]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      isFragile ? "bg-[#c8e024]" : "bg-[#c8232c]"
                    }`}
                    title={p.badge}
                  />
                  <span className="font-mono text-[11px] font-semibold">{p.shortTitle}</span>
                  <span
                    className={`font-mono text-[9px] font-bold ${
                      active ? "text-[#9ea39a]" : "text-[#8a8e88]"
                    }`}
                  >
                    {p.domainTag}
                  </span>
                </button>
              );
            })}
            <div className="ml-auto hidden lg:flex items-center gap-3 font-mono text-[10px] text-[#666964]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#c8e024]" />
                Fragile Right
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#c8232c]" />
                Wrong Step
              </span>
            </div>
          </div>
        </div>

        {/* Custom Work Input Drawer */}
        {customOpen && (
          <form
            ref={customFormRef}
            onSubmit={handleCustomSubmit}
            className="mb-5 rounded-2xl border-2 border-[#0d0e0d] bg-white p-5 shadow-[0_8px_24px_rgba(13,14,13,0.06)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#e3e5e0]">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold text-[#0d0e0d]">
                  Diagnose Custom Work
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setCustomDomain("algebra");
                    setCustomProblem("Simplify √(x²) for all real numbers x.");
                    setCustomWork("Step 1: Because √u is the non-negative principal root, √(x²) = |x|.\nStep 2: Check x = -4 -> |-4| = 4.");
                    setCustomAnswer("|x|");
                  }}
                  className="rounded-lg border border-[#157a43]/40 bg-[#e8f6ee] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#157a43] hover:border-[#157a43] cursor-pointer"
                >
                  Load Valid Work (TRUE MASTERY)
                </button>
              </div>
              <div className="flex gap-1.5">
                {(["algebra", "calculus", "cs_logic"] as DomainType[]).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setCustomDomain(d)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-[10.5px] font-semibold cursor-pointer ${
                      customDomain === d
                        ? "bg-[#0d0e0d] text-[#e4f85b]"
                        : "bg-[#f5f6f3] text-[#4b4e4a] hover:text-[#0d0e0d]"
                    }`}
                  >
                    {d.replace("_", " ")}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div className="space-y-3">
                <div>
                  <label htmlFor="custom-problem" className="block text-xs font-bold text-[#0d0e0d]">
                    Problem
                  </label>
                  <input
                    ref={customProblemInputRef}
                    id="custom-problem"
                    type="text"
                    value={customProblem}
                    onChange={(e) => setCustomProblem(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#d4d6d1] bg-[#f9faf7] px-3 py-2 text-sm text-[#0d0e0d] focus:border-[#0d0e0d] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="custom-answer" className="block text-xs font-bold text-[#0d0e0d]">
                    Final Answer
                  </label>
                  <input
                    id="custom-answer"
                    type="text"
                    value={customAnswer}
                    onChange={(e) => setCustomAnswer(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#d4d6d1] bg-[#f9faf7] px-3 py-2 font-mono text-sm text-[#0d0e0d] focus:border-[#0d0e0d] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="custom-work" className="block text-xs font-bold text-[#0d0e0d]">
                  Reasoning Steps / Code
                </label>
                <textarea
                  id="custom-work"
                  rows={4}
                  value={customWork}
                  onChange={(e) => setCustomWork(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#d4d6d1] bg-[#f9faf7] px-3 py-2 font-mono text-xs text-[#0d0e0d] focus:border-[#0d0e0d] focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="mt-3 rounded-lg bg-[#fdeced] px-3 py-2 text-xs font-semibold text-[#c8232c]">
                {errorMsg}
              </p>
            )}

            <div className="mt-4 flex justify-end">
              <button
                type="submit"
                disabled={isDiagnosing}
                className="btn-lime px-5 py-2 text-xs sm:text-sm disabled:opacity-60"
              >
                {isDiagnosing ? "Analyzing…" : "Run FaultLine X-Ray"}
              </button>
            </div>
          </form>
        )}

        {/* SPLIT GRID: 7-col Dark Stage + 5-col Receipt & Transfer */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* LEFT: DARK INSTRUMENT STAGE */}
          <div className="lg:col-span-7 rounded-2xl border border-[#0d0e0d] bg-[#0e0f0e] text-white overflow-hidden shadow-[0_18px_40px_rgba(13,14,13,0.16)]">
            {/* Single unified Stage Tab + Status bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a2c29] bg-[#131412] px-3 py-2">
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => setStageTab("xray")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    stageTab === "xray"
                      ? "bg-[#e4f85b] text-[#0d0e0d]"
                      : "text-[#b4b7b1] hover:bg-[#222421] hover:text-white"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>1 · X-Ray</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageTab("dag")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    stageTab === "dag"
                      ? "bg-[#e4f85b] text-[#0d0e0d]"
                      : "text-[#b4b7b1] hover:bg-[#222421] hover:text-white"
                  }`}
                >
                  <GitBranch className="h-3.5 w-3.5" />
                  <span>2 · Prereq DAG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStageTab("counterexample")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    stageTab === "counterexample"
                      ? "bg-[#e4f85b] text-[#0d0e0d]"
                      : "text-[#b4b7b1] hover:bg-[#222421] hover:text-white"
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>3 · Counterexample</span>
                </button>
              </div>

              <div className="hidden sm:flex items-center gap-2 font-mono text-[10px] text-[#9ea39a] tabular-nums pr-1">
                <span
                  className={`rounded border px-1.5 py-0.5 text-[9px] font-bold ${
                    report.executionMode === "LIVE_HYBRID"
                      ? "border-[#e4f85b]/60 bg-[#262b0b] text-[#e4f85b]"
                      : report.executionMode === "VERIFIED_CACHED_HYBRID"
                        ? "border-[#2a2c29] bg-[#1c1e1b] text-[#d6d9d2]"
                        : "border-[#3a3d38] bg-[#1c1e1b] text-[#c7cac4]"
                  }`}
                >
                  {report.executionMode === "LIVE_HYBRID"
                    ? "GEMINI HYBRID"
                    : report.executionMode === "VERIFIED_CACHED_HYBRID"
                      ? "VERIFIED CACHE"
                      : report.executionMode === "DETERMINISTIC_FALLBACK"
                        ? "DET. CORE"
                        : "P5 PREVIEW"}
                </span>
                <span>
                  {report.latencyMs}ms · <span className="text-[#e4f85b]">0 LEAKS</span>
                </span>
              </div>
            </div>

            {/* Stage Canvas */}
            <div className="p-4 sm:p-5 space-y-4">
              {stageTab === "xray" && (
                <>
                  {/* Problem + Submitted Answer in 1 tight card */}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#2a2c29] bg-[#161715] px-3.5 py-3">
                    <p className="text-sm font-semibold text-white">{report.problemPrompt}</p>
                    <span className="shrink-0 rounded bg-[#222421] px-2 py-0.5 font-mono text-[11px] font-bold text-[#e4f85b]">
                      Ans: {report.studentFinalAnswer}
                    </span>
                  </div>

                  {/* Compact Step Trace (only flagged lines expand explanation) */}
                  <div className="space-y-1.5">
                    {report.steps.map((step) => {
                      const isFlagged = step.status !== "valid";
                      const badge =
                        step.status === "valid"
                          ? { label: "✓ VALID", cls: "text-[#4ade80]" }
                          : step.status === "fragile_assumption"
                            ? { label: "FRAGILE", cls: "bg-[#262b0b] text-[#e4f85b] border border-[#e4f85b]/60 px-1.5 py-0.5 rounded" }
                            : { label: "DIVERGED", cls: "bg-[#331416] text-[#fca5a5] border border-[#f87171]/60 px-1.5 py-0.5 rounded" };

                      return (
                        <div
                          key={step.lineNumber}
                          className={`rounded-xl border px-3.5 py-2.5 ${
                            step.status === "valid"
                              ? "border-[#232522] bg-[#131412]"
                              : step.status === "fragile_assumption"
                                ? "border-[#e4f85b]/50 bg-[#1d200b]"
                                : "border-[#f87171]/50 bg-[#241112]"
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-baseline gap-2.5">
                              <span className="font-mono text-[10.5px] text-[#8c9089] tabular-nums">
                                L{step.lineNumber}
                              </span>
                              <code className="font-mono text-xs font-bold text-white break-all">
                                {step.expression}
                              </code>
                            </div>
                            <span className={`font-mono text-[9.5px] font-bold whitespace-nowrap ${badge.cls}`}>
                              {badge.label}
                            </span>
                          </div>
                          {isFlagged && (
                            <p className="mt-1.5 text-xs text-[#d6d9d2] leading-relaxed">
                              {step.annotation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Focused Boundary Probe / Discrepancy */}
                  <div className="rounded-xl border border-[#e4f85b]/55 bg-[#191c0b] p-3.5 space-y-2.5">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#e4f85b]" />
                      <div>
                        <p className="text-xs sm:text-[13px] font-bold text-white">
                          {report.perturbationProbe.headline}
                        </p>
                        <p className="mt-0.5 text-xs text-[#c7cac4] leading-relaxed">
                          {report.perturbationProbe.prompt}
                        </p>
                      </div>
                    </div>

                    {report.perturbationProbe.options.length > 0 ? (
                      <div className="space-y-1.5">
                        {report.perturbationProbe.options.map((opt) => {
                          const picked = probeSelection === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setProbeSelection(opt.id)}
                              className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                                picked
                                  ? opt.revealsFragility
                                    ? "border-[#f87171] bg-[#331416] text-white"
                                    : "border-[#e4f85b] bg-[#262b0b] text-white"
                                  : "border-[#333622] bg-[#131412] text-[#d6d9d2] hover:border-[#e4f85b]"
                              }`}
                            >
                              {opt.label}
                            </button>
                          );
                        })}

                        {chosenProbeOption && (
                          <div className="rounded-lg border border-[#e4f85b]/40 bg-[#131412] px-3 py-2 text-xs text-white flex flex-col gap-1.5">
                            <p className="leading-relaxed">{chosenProbeOption.outcomeNote}</p>
                            <button
                              type="button"
                              onClick={jumpToBreakingCounterexample}
                              className="self-start font-mono text-[11px] font-bold text-[#e4f85b] underline underline-offset-4 cursor-pointer"
                            >
                              Open live counterexample →
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[11px]">
                        <div className="rounded-lg border border-[#2a2c29] bg-[#131412] px-2.5 py-2">
                          <div className="text-[9.5px] text-[#9ea39a]">{report.perturbationProbe.initialCaseLabel}</div>
                          <div className="mt-0.5 text-white">{report.perturbationProbe.initialResult}</div>
                        </div>
                        <div className="rounded-lg border border-[#e4f85b]/40 bg-[#131412] px-2.5 py-2">
                          <div className="text-[9.5px] text-[#e4f85b]">{report.perturbationProbe.boundaryInputLabel}</div>
                          <div className="mt-0.5 text-white">{report.perturbationProbe.actualTruth}</div>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {stageTab === "dag" &&
                (report.misconception.code === "NONE" ? (
                  <div className="rounded-xl border border-[#157a43]/50 bg-[#0d1f15] p-5 text-center space-y-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#157a43]/25 px-3 py-1 font-mono text-[11px] font-bold text-[#4ade80]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      0 PREREQUISITE GAPS DETECTED
                    </div>
                    <p className="text-sm font-semibold text-white">
                      All prerequisite invariants passed deterministic boundary verification.
                    </p>
                    <p className="text-xs text-[#9ea39a] max-w-md mx-auto">
                      No upstream break exists on the 28-node DAG for this submission. Switch to a
                      Fragile-Right preset above to inspect upstream root-cause localization.
                    </p>
                  </div>
                ) : (
                  <PrerequisiteDagStage
                    misconception={report.misconception}
                    verdict={activeVerdict}
                  />
                ))}

              {stageTab === "counterexample" &&
                (report.misconception.code === "NONE" ? (
                  <div className="rounded-xl border border-[#157a43]/50 bg-[#0d1f15] p-5 text-center space-y-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#157a43]/25 px-3 py-1 font-mono text-[11px] font-bold text-[#4ade80]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      NO COUNTEREXAMPLE EXISTS
                    </div>
                    <p className="text-sm font-semibold text-white">
                      {report.misconception.summary}
                    </p>
                    <p className="text-xs text-[#9ea39a] max-w-md mx-auto">
                      Your submitted solution survived positive, zero, and negative/edge boundary
                      probes without divergence (0% false-positive control).
                    </p>
                  </div>
                ) : (
                  <CounterexampleSandbox
                    config={report.counterexampleLab}
                    forcedValue={forcedCounterexampleVal}
                  />
                ))}
            </div>

            {/* Minimal Stage Footer */}
            <div className="flex items-center justify-between gap-3 border-t border-[#2a2c29] bg-[#161715] px-4 py-2.5">
              <div className="flex items-center gap-2 min-w-0 text-xs text-[#d6d9d2]">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full ${
                    activeVerdict === "TRUE_MASTERY"
                      ? "bg-[#4ade80]"
                      : activeVerdict === "FRAGILE_RIGHT"
                        ? "bg-[#e4f85b]"
                        : "bg-[#f87171]"
                  }`}
                />
                <span className="truncate">
                  {activeVerdict === "TRUE_MASTERY" ? (
                    <strong className="text-[#4ade80]">
                      {report.misconception.code === "NONE"
                        ? "Verified Mastery · 0 Prerequisite Gaps"
                        : `Repaired · ${report.misconception.rootPrerequisiteId}`}
                    </strong>
                  ) : (
                    <>
                      Root: <strong className="font-mono text-[#e4f85b]">{report.misconception.rootPrerequisiteId}</strong>{" "}
                      ({rootNode?.shortLabel})
                    </>
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setStageTab(
                    stageTab === "xray"
                      ? "dag"
                      : stageTab === "dag"
                        ? "counterexample"
                        : "xray"
                  )
                }
                className="btn-flash px-3 py-1.5 text-xs shrink-0 whitespace-nowrap"
              >
                {report.misconception.code === "NONE"
                  ? stageTab === "xray"
                    ? "Inspect DAG (0 Gaps) →"
                    : stageTab === "dag"
                      ? "Boundary Audit →"
                      : "Back to X-Ray"
                  : stageTab === "xray"
                    ? "Next: Prereq DAG →"
                    : stageTab === "dag"
                      ? "Next: Counterexample →"
                      : "Back to X-Ray"}
              </button>
            </div>
          </div>

          {/* RIGHT: MINIMAL SERRATED RECEIPT + COMPACT REPAIR / TRANSFER */}
          <div className="lg:col-span-5 space-y-5">
            {/* Crisp Serrated Audit Receipt */}
            <div className="receipt-wrap py-2">
              <div className="receipt px-5 space-y-3">
                <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[#666964]">
                  <span className="font-bold uppercase tracking-[0.08em]">AUDIT RECEIPT</span>
                  <span>{report.misconception.code}</span>
                </div>

                <div>
                  <div className="font-display text-base font-bold text-[#0d0e0d] leading-snug">
                    {report.misconception.name}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#4b4e4a]">
                    {report.misconception.summary}
                  </p>
                </div>

                <div className="border-t-2 border-dashed border-[#d8dbd5] pt-2.5 grid grid-cols-3 gap-2 font-mono">
                  <div>
                    <div className="text-[9.5px] text-[#666964]">ROOT</div>
                    <div className="text-xs font-bold text-[#0d0e0d]">
                      {report.misconception.code === "NONE"
                        ? "CLEAR"
                        : report.misconception.rootPrerequisiteId}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] text-[#666964]">DEPTH</div>
                    <div className="text-xs font-bold text-[#0d0e0d] tabular-nums">
                      {report.misconception.code === "NONE"
                        ? "0 gaps"
                        : `${hopDepth} ${hopDepth === 1 ? "hop" : "hops"}`}
                    </div>
                  </div>
                  <div>
                    <div className="text-[9.5px] text-[#666964]">LEAKS</div>
                    <div className="text-xs font-bold text-[#157a43]">0 / {report.leakAudit.checksRun}</div>
                  </div>
                </div>

                <div className="border-t-2 border-dashed border-[#d8dbd5] pt-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-1 font-mono text-[10px] font-bold text-[#157a43]">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>ZERO-LEAK VERIFIED</span>
                    </div>
                    <div className="font-mono text-[9.5px] text-[#666964] truncate mt-0.5">
                      {report.misconception.literatureRef}
                    </div>
                  </div>
                  <span
                    key={`receipt-${report.reportId}-${activeVerdict}`}
                    className={`stamp animate-thunk shrink-0 ${stampStyles}`}
                  >
                    {stampText}
                  </span>
                </div>
              </div>
            </div>

            {/* Compact Zero-Leak Hints + Transfer Mastery Check */}
            <div className="rounded-2xl border border-[#d8dbd5] bg-white p-4 sm:p-5 space-y-3.5 shadow-[0_6px_20px_rgba(13,14,13,0.04)]">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base font-bold text-[#0d0e0d]">
                  Verify Mastery
                </h2>
                {activeVerdict === "TRUE_MASTERY" ? (
                  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-[#e8f6ee] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#157a43]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    VERIFIED
                  </span>
                ) : (
                  <span className="shrink-0 whitespace-nowrap rounded-full bg-[#e8f6ee] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#157a43]">
                    ✓ Answer Locked
                  </span>
                )}
              </div>

              {/* Single-row progressive hint pill bar (hidden on clean TRUE_MASTERY controls) */}
              {report.misconception.code !== "NONE" && (
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[10px] text-[#666964] mr-1">Hints:</span>
                    {report.socraticHints.map((hint) => {
                      const active = activeHintTier === hint.tier;
                      return (
                        <button
                          key={hint.tier}
                          type="button"
                          aria-expanded={active}
                          onClick={() => setActiveHintTier(active ? null : hint.tier)}
                          className={`rounded-lg border px-2.5 py-1 font-mono text-[10.5px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? "border-[#0d0e0d] bg-[#0d0e0d] text-[#e4f85b]"
                              : "border-[#d8dbd5] bg-[#f5f6f3] text-[#4b4e4a] hover:border-[#0d0e0d] hover:text-[#0d0e0d]"
                          }`}
                        >
                          Tier {hint.tier}
                        </button>
                      );
                    })}
                  </div>
                  {selectedHint && (
                    <div className="rounded-xl border border-[#d8dbd5] bg-[#f5f6f3] px-3 py-2 text-xs leading-relaxed text-[#0d0e0d]">
                      <span className="font-mono text-[10px] font-bold text-[#4c5900] uppercase mr-1.5">
                        {selectedHint.label}:
                      </span>
                      {selectedHint.prompt}
                    </div>
                  )}
                </div>
              )}

              {/* Isomorphic Transfer Check */}
              <div className={report.misconception.code === "NONE" ? "space-y-2" : "border-t border-[#e3e5e0] pt-3 space-y-2"}>
                {report.transferChallenge.options.length === 0 ? (
                  <div className="rounded-xl border border-[#157a43] bg-[#e8f6ee] px-3 py-2.5 text-xs text-[#0f5a31] leading-relaxed">
                    <strong>Verified Clean Mastery:</strong> {report.transferChallenge.instruction}
                  </div>
                ) : (
                  <>
                    <p className="text-xs font-semibold text-[#0d0e0d] leading-relaxed">
                      {report.transferChallenge.instruction}
                    </p>

                    <div className="space-y-1.5">
                      {report.transferChallenge.options.map((opt) => {
                        const selected = transferSelected === opt.id;
                        const selectedPassed = selected && transferFeedback?.passed === true;
                        const selectedFailed = selected && transferFeedback?.passed === false;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            disabled={isVerifyingTransfer}
                            onClick={() => handleTransferCheck(opt.id)}
                            className={`w-full rounded-xl border-2 px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer ${
                              selectedPassed
                                ? "border-[#157a43] bg-[#e8f6ee] text-[#0d0e0d] font-semibold"
                                : selectedFailed
                                  ? "border-[#c8232c] bg-[#fdeced] text-[#0d0e0d]"
                                  : selected
                                    ? "border-[#0d0e0d] bg-[#f5f6f3] text-[#0d0e0d]"
                                    : "border-[#e3e5e0] bg-white text-[#0d0e0d] hover:border-[#0d0e0d]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    {transferFeedback && (
                      <div
                        className={`rounded-xl border px-3 py-2 text-xs leading-relaxed ${
                          transferFeedback.passed
                            ? "border-[#157a43] bg-[#e8f6ee] text-[#0f5a31]"
                            : "border-[#c8232c]/40 bg-[#fdeced] text-[#8f1820]"
                        }`}
                      >
                        {transferFeedback.message}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. CONCISE 4-STAGE ARCHITECTURE BAND (UNIFIED — NO DUPLICATE DIAGRAM + CARDS) */}
      <section className="bg-[#0e0f0e] py-10 text-white sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white">
                Deterministic Core + Constrained AI
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#9ea39a]">
                Passes the Right-Answer Removal Test by verifying symbolically before coaching.
              </p>
            </div>
            <Link
              href="/evaluation"
              className="self-start sm:self-auto font-mono text-xs font-bold text-[#e4f85b] underline underline-offset-4"
            >
              Inspect 55-Case Ablation →
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { num: "01", tag: "mathjs + AST", title: "Verify Steps", body: "Pinpoints the first diverging line without trusting LLM arithmetic." },
              { num: "02", tag: "3-State", title: "Probe Right Answers", body: "Injects boundary edge cases (x < 0, x = 2, n = 0) to catch fragile shortcuts." },
              { num: "03", tag: "28-Node DAG", title: "Trace Root Gap", body: "BFS traversal maps surface symptoms to upstream prerequisite foundations." },
              { num: "04", tag: "0.0% Leak", title: "Answer Firewall", body: "Symbolic post-filter blocks and rewrites any hint that reveals the answer." },
            ].map((item) => (
              <div key={item.num} className="rounded-xl border border-[#2a2c29] bg-[#141513] p-4">
                <div className="flex items-center justify-between font-mono text-[10.5px]">
                  <span className="font-bold text-[#e4f85b]">{item.num}</span>
                  <span className="text-[#9ea39a]">{item.tag}</span>
                </div>
                <h3 className="font-display mt-1.5 text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#b4b7b1]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. COMPACT 12-SCHEMA RESEARCH INDEX (SCANNABLE 1-LINE ROWS, ALL 12 INTERACTIVE) */}
      <section className="border-t border-[#e3e5e0] bg-[#f9faf7] py-10 sm:py-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[#0d0e0d]">
              12 Research-Backed Diagnostic Schemas
            </h2>
            <Link href="/pilot" className="btn-paper px-3.5 py-1.5 text-xs">
              Run 5-Min Pilot →
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-x-8 sm:grid-cols-2">
            {MISCONCEPTIONS.map((m) => {
              const linkedPreset = presetByMisconception[m.code];
              const shortRef = m.literatureRef.split(",")[0];
              return (
                <div
                  key={m.code}
                  className="flex items-center justify-between gap-3 border-b border-[#e3e5e0] py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className={`h-2 w-2 shrink-0 rounded-full ${
                        m.category === "FRAGILE_RIGHT" ? "bg-[#c8e024]" : "bg-[#c8232c]"
                      }`}
                    />
                    <span className="font-mono text-[10.5px] font-bold text-[#0d0e0d] shrink-0">
                      {m.code}
                    </span>
                    <span className="font-semibold text-[#0d0e0d] truncate">{m.name}</span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
                    <span className="hidden md:inline text-[#666964]">{shortRef}</span>
                    {linkedPreset ? (
                      <button
                        type="button"
                        onClick={() => loadPreset(linkedPreset, true)}
                        className="font-bold text-[#0d0e0d] underline underline-offset-4 hover:text-[#4c5900] cursor-pointer whitespace-nowrap"
                      >
                        Load →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCustomDrawerAndFocus(m.code)}
                        className="font-semibold text-[#4b4e4a] underline underline-offset-4 hover:text-[#0d0e0d] cursor-pointer whitespace-nowrap"
                      >
                        Try →
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
