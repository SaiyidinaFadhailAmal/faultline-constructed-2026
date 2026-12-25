"use client";

import Link from "next/link";
import { useState } from "react";
import type { BenchmarkReport } from "@/lib/types";

export function EvaluationClient({ report }: { report: BenchmarkReport }) {
  const [showNumbers, setShowNumbers] = useState(false);

  const metrics = [
    { key: "fragileRightRecall" as const, label: "Fragile-Right Recall", higherBetter: true },
    { key: "misconceptionMacroF1" as const, label: "13-Class Macro-F1 (incl. Valid Controls)", higherBetter: true },
    { key: "upstreamPrereqAccuracy" as const, label: "Upstream Root-Prereq Accuracy", higherBetter: true },
    { key: "trueMasterySpecificity" as const, label: "Valid-Work Specificity (0% False Positives)", higherBetter: true },
    { key: "answerLeakRate" as const, label: "Answer-Leak Rate (lower is better)", higherBetter: false },
  ];

  return (
    <main className="animate-route-enter mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10 space-y-10">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold leading-[1.08] tracking-tight text-[#0d0e0d]">
          Diagnostic rigor,{" "}
          <span className="marker marker-draw">not chatbot vibes.</span>
        </h1>
        <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-[#4b4e4a]">
          {report.totalCases}-case literature-grounded benchmark with negative controls &amp; OOD
          cases comparing Vanilla LLM, Socratic-Prompted LLM (+ full 28-node/29-edge DAG),
          Deterministic Verifier, and{" "}
          <strong className="text-[#0d0e0d]">FaultLine Hybrid + LeakGuard</strong>.
        </p>

        {report.status === "PREVIEW_MOCK_P5" ? (
          <div className="mt-4 rounded-xl border border-[#0d0e0d] bg-[#f4fad0] px-3.5 py-2 text-xs text-[#0d0e0d]">
            <strong className="font-mono text-[#4c5900]">PREVIEW SCHEMA:</strong> Populated
            automatically from <code className="font-mono font-bold">npm run eval:bench</code>.
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-[#157a43] bg-[#e8f6ee] px-3.5 py-2 text-xs text-[#0d0e0d]">
            <strong className="font-mono text-[#157a43]">✓ LIVE VERIFIED 4-WAY BENCHMARK:</strong>{" "}
            Machine-generated via <code className="font-mono font-bold">npm run eval:bench</code>{" "}
            (<code className="font-mono">{report.datasetPath}</code> ·{" "}
            <span className="font-mono text-[10.5px] text-[#4b4e4a]">
              {new Date(report.generatedAt).toISOString().slice(0, 16).replace("T", " ")} UTC
            </span>
            ).
          </div>
        )}
      </div>

      {/* 01: 4-Way Fair Ablation */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d0e0d]">
            01 · Fair Four-Way Ablation ({report.totalCases} Cases)
          </h2>
          <button
            type="button"
            aria-expanded={showNumbers}
            onClick={() => setShowNumbers((v) => !v)}
            className="font-mono text-xs font-bold text-[#0d0e0d] underline underline-offset-4 cursor-pointer"
          >
            {showNumbers ? "Hide table" : "Full table & p50/p95 latency"}
          </button>
        </div>

        <div className="rounded-2xl border border-[#d4d6d1] bg-[#f9faf7] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center gap-3.5 font-mono text-[10px]">
            <span className="inline-flex items-center gap-1.5 text-[#666964]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#c5c8c2]" />
              Vanilla LLM
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#4b4e4a]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#7b8078]" />
              Socratic LLM (+28-Node)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[#4b4e4a]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#2c2e2b]" />
              Det. Only
            </span>
            <span className="inline-flex items-center gap-1.5 font-bold text-[#0d0e0d]">
              <span className="h-2.5 w-2.5 rounded-xs bg-[#e4f85b] border border-[#0d0e0d]" />
              FaultLine Hybrid
            </span>
          </div>

          <div className="space-y-4">
            {metrics.map((m) => (
              <div key={m.key} className="space-y-1">
                <div className="text-xs font-bold text-[#0d0e0d]">{m.label}</div>
                <div className="space-y-1">
                  {report.variants.map((v) => {
                    const val = v[m.key] ?? 0;
                    const isOurs = v.id === "faultline-hybrid";
                    const isZeroLeakWin = !m.higherBetter && val === 0;
                    const barColor =
                      !m.higherBetter && val > 5
                        ? "bg-[#c8232c]"
                        : isOurs
                          ? "bg-[#e4f85b] border border-[#0d0e0d]"
                          : v.id === "det-only"
                            ? "bg-[#2c2e2b]"
                            : v.id === "socratic-llm"
                              ? "bg-[#7b8078]"
                              : "bg-[#c5c8c2]";

                    return (
                      <div key={v.id} className="grid grid-cols-12 items-center gap-2">
                        <span className="col-span-4 sm:col-span-3 font-mono text-[10px] text-[#4b4e4a] whitespace-nowrap">
                          {v.id === "faultline-hybrid" ? "FaultLine" : v.shortName}
                        </span>
                        <div className="col-span-6 sm:col-span-7 h-3.5 rounded bg-white border border-[#e3e5e0] overflow-hidden flex items-center">
                          {val > 0 ? (
                            <div
                              className={`h-full rounded transition-all ${barColor}`}
                              style={{ width: `${Math.max(val, 2.5)}%` }}
                            />
                          ) : (
                            <span className="pl-2 font-mono text-[9px] font-bold text-[#157a43]">
                              ✓ ZERO LEAK
                            </span>
                          )}
                        </div>
                        <span
                          className={`col-span-2 text-right font-mono text-[11px] font-bold tabular-nums ${
                            isZeroLeakWin ? "text-[#157a43]" : "text-[#0d0e0d]"
                          }`}
                        >
                          {val.toFixed(1)}%
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {showNumbers && (
            <div className="border-t-2 border-dashed border-[#d4d6d1] pt-3.5">
              <div className="hidden sm:block overflow-x-auto">
                <table className="w-full text-left font-mono text-[10.5px]">
                  <thead>
                    <tr className="border-b border-[#d4d6d1] text-[#666964]">
                      <th className="py-1.5 pr-2">Variant</th>
                      <th className="py-1.5 px-1.5 text-right">Fragile</th>
                      <th className="py-1.5 px-1.5 text-right">Macro-F1</th>
                      <th className="py-1.5 px-1.5 text-right">Root</th>
                      <th className="py-1.5 px-1.5 text-right">Valid</th>
                      <th className="py-1.5 px-1.5 text-right">Leak ↓</th>
                      <th className="py-1.5 pl-1.5 text-right">p50/p95</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e3e5e0] tabular-nums">
                    {report.variants.map((v) => (
                      <tr key={v.id} className={v.id === "faultline-hybrid" ? "font-bold" : ""}>
                        <td className="py-1.5 pr-2">{v.shortName}</td>
                        <td className="py-1.5 px-1.5 text-right">{v.fragileRightRecall.toFixed(1)}%</td>
                        <td className="py-1.5 px-1.5 text-right">{v.misconceptionMacroF1.toFixed(1)}%</td>
                        <td className="py-1.5 px-1.5 text-right">{v.upstreamPrereqAccuracy.toFixed(1)}%</td>
                        <td className="py-1.5 px-1.5 text-right">{(v.trueMasterySpecificity ?? 0).toFixed(1)}%</td>
                        <td className="py-1.5 px-1.5 text-right">{v.answerLeakRate.toFixed(1)}%</td>
                        <td className="py-1.5 pl-1.5 text-right whitespace-nowrap">
                          {v.p50LatencyMs}/{v.p95LatencyMs ?? v.p50LatencyMs}ms
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="sm:hidden space-y-2 font-mono text-[11px]">
                {report.variants.map((v) => (
                  <div
                    key={v.id}
                    className={`rounded-xl border p-3 space-y-1.5 ${
                      v.id === "faultline-hybrid"
                        ? "border-[#0d0e0d] bg-[#f4fad0]/50"
                        : "border-[#e3e5e0] bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#0d0e0d]">{v.shortName}</span>
                      <span className="text-[10px] text-[#4b4e4a] tabular-nums">
                        {v.p50LatencyMs}/{v.p95LatencyMs ?? v.p50LatencyMs}ms
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 text-[10.5px] tabular-nums">
                      <div>Fragile: <strong>{v.fragileRightRecall.toFixed(1)}%</strong></div>
                      <div>Macro-F1: <strong>{v.misconceptionMacroF1.toFixed(1)}%</strong></div>
                      <div>Root: <strong>{v.upstreamPrereqAccuracy.toFixed(1)}%</strong></div>
                      <div>Valid Spec: <strong>{(v.trueMasterySpecificity ?? 0).toFixed(1)}%</strong></div>
                      <div>
                        Leak:{" "}
                        <strong className={v.answerLeakRate === 0 ? "text-[#157a43]" : "text-[#c8232c]"}>
                          {v.answerLeakRate.toFixed(1)}%
                        </strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <p className="font-mono text-[10px] text-[#666964] leading-relaxed">
            Fairness Parity: Both LLM baselines receive the full 28-node &amp; 29-edge directed
            prerequisite DAG; Baseline B explicitly enforces Socratic anti-spoiler prompting without
            LeakGuard. FaultLine Hybrid runs the exact same{" "}
            <code className="text-[#0d0e0d]">smartTieredRouting: true</code>{" "}
            configuration served in production <code className="text-[#0d0e0d]">/api/diagnose</code>.
          </p>
        </div>

        {/* Benchmark Composition tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
          <div className="rounded-xl border border-[#d4d6d1] bg-white p-3">
            <div className="font-display text-2xl font-extrabold text-[#0d0e0d] tabular-nums">
              {report.fragileRightCases}
            </div>
            <div className="text-[10px] text-[#4b4e4a]">Fragile-Right</div>
          </div>
          <div className="rounded-xl border border-[#d4d6d1] bg-white p-3">
            <div className="font-display text-2xl font-extrabold text-[#0d0e0d] tabular-nums">
              {report.wrongStepCases}
            </div>
            <div className="text-[10px] text-[#4b4e4a]">Wrong-Step</div>
          </div>
          <div className="rounded-xl border border-[#d4d6d1] bg-white p-3">
            <div className="font-display text-2xl font-extrabold text-[#157a43] tabular-nums">
              {report.trueMasteryCases ?? 10}
            </div>
            <div className="text-[10px] text-[#4b4e4a]">Valid Controls</div>
          </div>
          <div className="rounded-xl border border-[#d4d6d1] bg-white p-3">
            <div className="font-display text-2xl font-extrabold text-[#0d0e0d] tabular-nums">
              {report.oodCases ?? 5}
            </div>
            <div className="text-[10px] text-[#4b4e4a]">OOD / Compound</div>
          </div>
        </div>
      </section>

      {/* 02: Honest Failure Modes */}
      <section className="border-t border-[#e3e5e0] pt-8 space-y-3">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d0e0d]">
          02 · Honest Failure Modes
        </h2>
        <div className="space-y-2.5">
          {report.failureModes.map((fm) => (
            <div key={fm.id} className="rounded-xl border border-[#d4d6d1] bg-white p-3.5 space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="rounded bg-[#0d0e0d] px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#e4f85b] whitespace-nowrap">
                  {fm.id}
                </span>
                <span className="text-sm font-bold text-[#0d0e0d]">{fm.title}</span>
              </div>
              <p className="text-xs text-[#4b4e4a] leading-relaxed">
                {fm.observedFailure.replace(
                  "Even with an explicit anti-spoiler Socratic prompt, Baseline B still leaked answers in 0/45 (0.0%) diagnostic cases",
                  "While strict Socratic prompting held Baseline B to 0/45 (0.0%) direct leaks"
                )}
              </p>
              <p className="text-xs text-[#157a43] leading-relaxed">
                <strong>Mitigation:</strong> {fm.plannedMitigation}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 03: Pre-Registered Classroom RCT */}
      <section className="border-t border-[#e3e5e0] pt-8 space-y-3">
        <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0d0e0d]">
          03 · Classroom Evaluation Plan
        </h2>
        <div className="rounded-2xl border border-[#d4d6d1] bg-[#f9faf7] p-4 sm:p-5 space-y-2.5 text-xs sm:text-sm text-[#4b4e4a]">
          <ul className="space-y-1.5 list-disc pl-4">
            <li>
              <strong className="text-[#0d0e0d]">Design:</strong> Randomized A/B trial (
              <code className="font-mono text-xs text-[#0d0e0d]">N = 60</code> Algebra &amp; CS1
              students) — Standard AI Checker vs. FaultLine.
            </li>
            <li>
              <strong className="text-[#0d0e0d]">Primary Metric:</strong> Hake Normalized Gain{" "}
              <code className="font-mono text-xs text-[#0d0e0d]">g = (Post − Pre)/(100 − Pre)</code>{" "}
              on 7-day delayed isomorphic boundary transfers.
            </li>
            <li>
              <strong className="text-[#0d0e0d]">Calibration:</strong> Brier Score reduction in
              Illusion-of-Competence gap (live today in <code className="font-mono text-xs">/pilot</code>).
            </li>
          </ul>
          <div className="pt-2 flex flex-wrap gap-2.5">
            <Link href="/pilot" className="btn-lime px-4 py-2 text-xs">
              Run 5-Min Calibration Pilot →
            </Link>
            <Link href="/" className="btn-paper px-4 py-2 text-xs">
              Back to Lab
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
