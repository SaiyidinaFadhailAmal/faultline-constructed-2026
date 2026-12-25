"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, Download, RotateCcw, ShieldCheck } from "lucide-react";
import { CounterexampleSandbox } from "@/components/CounterexampleSandbox";
import type { CounterexampleLabConfig } from "@/lib/types";

const PILOT_SANDBOX_CONFIGS: Record<string, CounterexampleLabConfig> = {
  "ALG-01": {
    kind: "function_plot",
    title: "Live Divergence Plotter: √(x²) vs. Student Rule (x)",
    caption: "Drag x across zero into negative territory to watch both curves split sharply for x < 0.",
    sliderLabel: "Test input x",
    min: -6,
    max: 6,
    step: 1,
    defaultValue: 4,
    breakingValue: -4,
    studentFormulaLabel: "Student rule: y = x",
    trueFormulaLabel: "True function: y = √(x²)",
    evaluatorKey: "sqrt_x_sq",
  },
  "ALG-02": {
    kind: "function_plot",
    title: "Removable Hole Inspector: (x² − 4)/(x − 2) vs. x + 2",
    caption: "Slide x directly onto x = 2 to reveal the 0/0 removable hole.",
    sliderLabel: "Test input x",
    min: -2,
    max: 6,
    step: 1,
    defaultValue: 5,
    breakingValue: 2,
    studentFormulaLabel: "Student rule: y = x + 2 (solid)",
    trueFormulaLabel: "True f(x): hole at x = 2",
    evaluatorKey: "removable_hole",
  },
  "CS-01": {
    kind: "trace_stepper",
    title: "Deterministic Call-Stack Stepper: fact(n)",
    caption: "Slide input n down from 3 to 0 to watch runaway negative recursion.",
    sliderLabel: "Input n",
    min: 0,
    max: 4,
    step: 1,
    defaultValue: 3,
    breakingValue: 0,
    studentFormulaLabel: "Base check: if (n === 1)",
    trueFormulaLabel: "Safe domain: n ≥ 0 terminates at 0",
    evaluatorKey: "recursion_factorial",
  },
};

interface PilotQuestion {
  id: string;
  code: string;
  title: string;
  initialPrompt: string;
  boundaryProbe: string;
  probeOptions: { id: string; label: string; survived: boolean }[];
  counterexampleNote: string;
  sandboxConfig: CounterexampleLabConfig;
  transferPrompt: string;
  transferOptions: { id: string; label: string; correct: boolean; feedback: string }[];
}

const PILOT_ITEMS: PilotQuestion[] = [
  {
    id: "P1",
    code: "ALG-01",
    title: "Principal Root Boundary",
    initialPrompt: "Student simplifies √(x²) = x and gets 4 when x = 4.",
    boundaryProbe: "What does √((−5)²) evaluate to?",
    probeOptions: [
      { id: "a", label: "−5 (root cancels square)", survived: false },
      { id: "b", label: "+5 (principal root is non-negative)", survived: true },
    ],
    counterexampleNote: "Squaring −5 gives +25 first, and √25 = +5 = |−5|. Drag x into negative territory below to observe the divergence live.",
    sandboxConfig: PILOT_SANDBOX_CONFIGS["ALG-01"],
    transferPrompt: "Transfer: When k < 0, what equals √((k − 1)²)?",
    transferOptions: [
      { id: "t1", label: "k − 1", correct: false, feedback: "For k < 0, k − 1 is negative, but a principal root is always ≥ 0." },
      { id: "t2", label: "|k − 1|  (i.e. 1 − k)", correct: true, feedback: "Verified! |k − 1| preserves non-negativity across k < 0." },
    ],
  },
  {
    id: "P2",
    code: "ALG-02",
    title: "Domain-Blind Cancellation",
    initialPrompt: "Student simplifies f(x) = (x² − 4)/(x − 2) to x + 2 and gets f(5) = 7.",
    boundaryProbe: "What is f(2) for the original function?",
    probeOptions: [
      { id: "a", label: "4 (from 2 + 2)", survived: false },
      { id: "b", label: "Undefined (0/0 hole at x = 2)", survived: true },
    ],
    counterexampleNote: "Cancelling (x − 2)/(x − 2) requires x ≠ 2; slide directly onto x = 2 below to inspect the removable hole.",
    sandboxConfig: PILOT_SANDBOX_CONFIGS["ALG-02"],
    transferPrompt: "Transfer: Where does g(x) = (x² − 16)/(x + 4) have a removable hole?",
    transferOptions: [
      { id: "t1", label: "Nowhere once simplified to x − 4", correct: false, feedback: "The original denominator (x + 4) is still zero at x = −4." },
      { id: "t2", label: "At x = −4 (denominator = 0)", correct: true, feedback: "Verified! Domain exclusion x ≠ −4 persists after cancellation." },
    ],
  },
  {
    id: "P3",
    code: "CS-01",
    title: "Happy-Path Recursion Guard",
    initialPrompt: "function fact(n) { if (n === 1) return 1; return n * fact(n - 1); } passes fact(3) === 6.",
    boundaryProbe: "What happens when fact(0) is called?",
    probeOptions: [
      { id: "a", label: "Returns 1 cleanly", survived: false },
      { id: "b", label: "Stack overflow (skips n === 1 into −1, −2, …)", survived: true },
    ],
    counterexampleNote: "0 === 1 is false, so recursion descends into negative infinity. Trigger n = 0 in the live Call-Stack Stepper below.",
    sandboxConfig: PILOT_SANDBOX_CONFIGS["CS-01"],
    transferPrompt: "Transfer: countdown(k) stops only when k === 0. Which call crashes?",
    transferOptions: [
      { id: "t1", label: "countdown(3)", correct: false, feedback: "countdown(3) hits 3 → 2 → 1 → 0 cleanly." },
      { id: "t2", label: "countdown(-1) (already past 0)", correct: true, feedback: "Verified! Inputs below an exact-equality base guard recurse infinitely." },
    ],
  },
];

interface PilotRecord {
  itemId: string;
  code: string;
  preConfidencePct: number;
  preSurvived: boolean;
  brierError: number;
  postPassed: boolean;
}

export default function PilotPage() {
  const [consentChecked, setConsentChecked] = useState(false);
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<"probe" | "repair" | "feedback" | "done">("probe");
  const [confidencePct, setConfidencePct] = useState<number>(80);
  const [probePicked, setProbePicked] = useState<string | null>(null);
  const [transferPicked, setTransferPicked] = useState<string | null>(null);
  const [records, setRecords] = useState<PilotRecord[]>([]);

  const item = PILOT_ITEMS[index];
  const pickedProbeOpt = item.probeOptions.find((o) => o.id === probePicked);
  const pickedTransferOpt = item.transferOptions.find((o) => o.id === transferPicked);

  function handleProbe(optionId: string) {
    setProbePicked(optionId);
    setPhase("repair");
  }

  function handleTransfer(optionId: string) {
    setTransferPicked(optionId);
    setPhase("feedback");
  }

  function handleAdvance() {
    const preOpt = item.probeOptions.find((o) => o.id === probePicked);
    const postOpt = item.transferOptions.find((o) => o.id === transferPicked);
    const preSurvived = Boolean(preOpt?.survived);
    const p = confidencePct / 100;
    const y = preSurvived ? 1 : 0;
    const brierError = Number(Math.pow(p - y, 2).toFixed(3));

    setRecords((prev) => [
      ...prev,
      {
        itemId: item.id,
        code: item.code,
        preConfidencePct: confidencePct,
        preSurvived,
        brierError,
        postPassed: Boolean(postOpt?.correct),
      },
    ]);
    setProbePicked(null);
    setTransferPicked(null);
    setConfidencePct(80);

    if (index + 1 < PILOT_ITEMS.length) {
      setIndex(index + 1);
      setPhase("probe");
    } else {
      setPhase("done");
    }
  }

  function resetPilot() {
    setIndex(0);
    setPhase("probe");
    setProbePicked(null);
    setTransferPicked(null);
    setConfidencePct(80);
    setRecords([]);
  }

  const preCount = records.filter((r) => r.preSurvived).length;
  const postCount = records.filter((r) => r.postPassed).length;
  const prePct = records.length > 0 ? (preCount / records.length) * 100 : 0;
  const postPct = records.length > 0 ? (postCount / records.length) * 100 : 0;
  const hakeGain =
    prePct >= 100
      ? null
      : Number(((postPct - prePct) / (100 - prePct)).toFixed(2));
  const meanBrier =
    records.length > 0
      ? Number(
          (records.reduce((acc, r) => acc + r.brierError, 0) / records.length).toFixed(3)
        )
      : 0;

  function exportJson() {
    const payload = {
      protocol: "FaultLine-MiniPilot-v2-Calibration",
      anonymousSession: true,
      completedAt: new Date().toISOString(),
      totalItems: PILOT_ITEMS.length,
      preProbeSurvived: preCount,
      postTransferPassed: postCount,
      fragileConvertedToMastery: records.filter((r) => !r.preSurvived && r.postPassed).length,
      hakeNormalizedGain: hakeGain,
      illusionOfCompetenceBrierScore: meanBrier,
      records,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "faultline-pilot-session.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="animate-route-enter mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-5 border-b border-[#e3e5e0]">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0d0e0d]">
            5-Min Calibration &amp; Transfer Pilot
          </h1>
          <p className="mt-1 text-sm text-[#4b4e4a]">
            Measures Illusion-of-Competence (Brier Score) &amp; Hake Normalized Gain via interactive
            counterexample repair. 100% local.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="rounded-lg bg-[#f5f6f3] border border-[#e3e5e0] px-2.5 py-1 font-mono text-xs font-bold text-[#0d0e0d] tabular-nums whitespace-nowrap">
            {!started
              ? "STEP 0 · CONSENT"
              : phase === "done"
                ? "3 / 3 DONE"
                : `ITEM ${index + 1} / ${PILOT_ITEMS.length}`}
          </span>
          {started && (
            <button type="button" onClick={resetPilot} className="btn-paper px-3 py-1 text-xs">
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 rounded-2xl border border-[#d4d6d1] bg-white overflow-hidden shadow-[0_8px_24px_rgba(13,14,13,0.05)]">
        <div className="flex items-center justify-between gap-2 border-b border-[#e3e5e0] bg-[#f9faf7] px-5 py-2.5 font-mono text-[10.5px] text-[#666964]">
          <span className="inline-flex items-center gap-1.5 font-bold text-[#157a43]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            ANONYMOUS · NO DATA UPLOADED
          </span>
          <span className="hidden sm:inline">CONFIDENCE → PROBE → LAB → TRANSFER</span>
        </div>

        <div className="p-5 sm:p-7">
          {!started ? (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#4b4e4a]">
                Tests 3 classic <em>Fragile-Right</em> items (Algebra + CS). For each item you rate
                confidence, test a boundary probe, interact with the visual counterexample sandbox,
                and solve an isomorphic transfer check.
              </p>
              <label className="flex items-start gap-3 rounded-xl border border-[#d4d6d1] bg-[#f9faf7] p-3.5 text-xs text-[#0d0e0d] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#0d0e0d]"
                />
                <span>
                  I consent to run this voluntary, anonymous 3-item educational calibration pilot
                  locally.
                </span>
              </label>
              <button
                type="button"
                disabled={!consentChecked}
                onClick={() => setStarted(true)}
                className="btn-lime px-5 py-2.5 text-sm disabled:opacity-45 disabled:cursor-not-allowed"
              >
                Start 5-Min Pilot
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : phase !== "done" ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="shrink-0 whitespace-nowrap rounded-full bg-[#0d0e0d] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#e4f85b]">
                  {item.code}
                </span>
                <h2 className="font-display text-lg font-bold text-[#0d0e0d]">{item.title}</h2>
              </div>

              <div className="rounded-xl border border-[#e3e5e0] bg-[#f5f6f3] p-3.5 font-mono text-xs text-[#0d0e0d]">
                {item.initialPrompt}
              </div>

              {phase === "probe" ? (
                <div className="space-y-4">
                  {/* Confidence Calibration Slider (computes Brier Score!) */}
                  <div className="rounded-xl border border-[#d4d6d1] bg-[#f9faf7] p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <label htmlFor="pilot-confidence" className="font-bold text-[#0d0e0d]">
                        Pre-Probe Confidence (for Brier Calibration):
                      </label>
                      <span className="rounded bg-[#0d0e0d] px-2 py-0.5 font-mono text-[11px] font-bold text-[#e4f85b] tabular-nums">
                        {confidencePct}%
                      </span>
                    </div>
                    <input
                      id="pilot-confidence"
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={confidencePct}
                      onChange={(e) => setConfidencePct(Number(e.target.value))}
                      className="w-full accent-[#0d0e0d] cursor-pointer"
                    />
                    <div className="flex justify-between font-mono text-[9.5px] text-[#666964]">
                      <span>0% Guessing</span>
                      <span>50% Unsure</span>
                      <span>100% Certain</span>
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <p className="text-sm font-bold text-[#0d0e0d]">{item.boundaryProbe}</p>
                    {item.probeOptions.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleProbe(opt.id)}
                        className="w-full rounded-xl border-2 border-[#e3e5e0] bg-white px-4 py-2.5 text-left text-sm font-medium text-[#0d0e0d] hover:border-[#0d0e0d] transition-colors cursor-pointer"
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    className={`rounded-xl border-2 p-3.5 space-y-1 ${
                      pickedProbeOpt?.survived
                        ? "border-[#157a43] bg-[#e8f6ee]"
                        : "border-[#0d0e0d] bg-[#f4fad0]"
                    }`}
                  >
                    <div
                      className={`font-mono text-[10.5px] font-bold uppercase ${
                        pickedProbeOpt?.survived ? "text-[#157a43]" : "text-[#4c5900]"
                      }`}
                    >
                      {pickedProbeOpt?.survived
                        ? `✓ Boundary Probe Survived (Confidence ${confidencePct}%)`
                        : `⚠ Fragile Shortcut Exposed (Confidence ${confidencePct}% → Overconfidence Gap)`}
                    </div>
                    <p className="text-xs leading-relaxed text-[#0d0e0d]">
                      {item.counterexampleNote}
                    </p>
                  </div>

                  {/* Live Embedded Interactive Counterexample Sandbox */}
                  <div className="rounded-2xl border border-[#0d0e0d] bg-[#0e0f0e] p-4 text-white">
                    <CounterexampleSandbox
                      config={item.sandboxConfig}
                      forcedValue={item.sandboxConfig.breakingValue}
                    />
                  </div>

                  <div className="space-y-2">
                    <p className="text-sm font-bold text-[#0d0e0d]">{item.transferPrompt}</p>
                    {item.transferOptions.map((opt) => {
                      const picked = transferPicked === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={phase === "feedback"}
                          onClick={() => handleTransfer(opt.id)}
                          className={`w-full rounded-xl border-2 px-4 py-2.5 text-left text-sm font-medium transition-colors ${
                            picked
                              ? opt.correct
                                ? "border-[#157a43] bg-[#e8f6ee] text-[#0d0e0d] font-semibold"
                                : "border-[#c8232c] bg-[#fdeced] text-[#0d0e0d]"
                              : phase === "feedback"
                                ? "border-[#e3e5e0] bg-[#f9faf7] text-[#666964]"
                                : "border-[#e3e5e0] bg-white text-[#0d0e0d] hover:border-[#0d0e0d] cursor-pointer"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>

                  {phase === "feedback" && pickedTransferOpt && (
                    <div className="space-y-3">
                      <div
                        className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                          pickedTransferOpt.correct
                            ? "border-[#157a43] bg-[#e8f6ee] text-[#0f5a31]"
                            : "border-[#c8232c]/40 bg-[#fdeced] text-[#8f1820]"
                        }`}
                      >
                        <strong>{pickedTransferOpt.correct ? "✓ Passed: " : "✗ Not quite: "}</strong>
                        {pickedTransferOpt.feedback}
                      </div>
                      <button type="button" onClick={handleAdvance} className="btn-lime px-5 py-2 text-sm">
                        {index + 1 < PILOT_ITEMS.length
                          ? `Continue to Item ${index + 2} of ${PILOT_ITEMS.length}`
                          : "View Calibration & Hake Gain Results"}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 text-[#157a43]" />
                <h2 className="font-display text-xl font-extrabold text-[#0d0e0d]">
                  Pilot Complete — Quantitative Learning Telemetry
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                <div className="rounded-xl border border-[#e3e5e0] bg-[#f5f6f3] p-3">
                  <div className="text-[9.5px] text-[#666964]">PRE-PROBE</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#0d0e0d] tabular-nums">
                    {preCount} / 3
                  </div>
                </div>
                <div className="rounded-xl border border-[#e3e5e0] bg-[#f5f6f3] p-3">
                  <div className="text-[9.5px] text-[#666964]">TRANSFER</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#157a43] tabular-nums">
                    {postCount} / 3
                  </div>
                </div>
                <div className="rounded-xl border-2 border-[#0d0e0d] bg-[#e4f85b] p-3">
                  <div className="text-[9.5px] font-bold text-[#0d0e0d]">HAKE GAIN g</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#0d0e0d] tabular-nums">
                    {hakeGain === null ? "Ceiling" : hakeGain.toFixed(2)}
                  </div>
                </div>
                <div className="rounded-xl border border-[#e3e5e0] bg-[#f5f6f3] p-3">
                  <div className="text-[9.5px] text-[#666964]">BRIER ERROR</div>
                  <div className="mt-1 font-display text-2xl font-extrabold text-[#0d0e0d] tabular-nums">
                    {meanBrier.toFixed(3)}
                  </div>
                </div>
              </div>

              <p className="font-mono text-[10.5px] text-[#666964] leading-relaxed">
                Hake Gain g = (Post% − Pre%) / (100 − Pre%). Brier Score = mean((confidence − survived)²); lower indicates better self-calibration.
              </p>

              <div className="flex flex-wrap gap-2.5">
                <button type="button" onClick={exportJson} className="btn-lime px-4 py-2 text-xs sm:text-sm">
                  <Download className="h-4 w-4" />
                  Export Anonymous JSON
                </button>
                <button type="button" onClick={resetPilot} className="btn-paper px-4 py-2 text-xs sm:text-sm">
                  Run Again
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
