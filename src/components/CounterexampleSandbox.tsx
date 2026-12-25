"use client";

import { useEffect, useMemo, useState } from "react";
import {
  evaluateAreaModel,
  evaluateFunctionPlot,
  evaluateTraceStepper,
} from "@/lib/counterexampleMath";
import type { CounterexampleLabConfig } from "@/lib/types";

interface Props {
  config: CounterexampleLabConfig;
  forcedValue?: number | null;
}

export function CounterexampleSandbox({ config, forcedValue }: Props) {
  const clampVal = (v: number) => Math.max(config.min, Math.min(config.max, v));
  const [sliderVal, setSliderVal] = useState<number>(() => clampVal(config.defaultValue));

  useEffect(() => {
    setSliderVal(clampVal(config.defaultValue));
  }, [config.evaluatorKey, config.defaultValue, config.min, config.max]);

  useEffect(() => {
    if (forcedValue !== null && forcedValue !== undefined) {
      setSliderVal(clampVal(forcedValue));
    }
  }, [forcedValue, config.min, config.max]);

  const safeBreakVal = clampVal(config.breakingValue);
  const safeDefaultVal = clampVal(config.defaultValue);
  const safeSliderVal = clampVal(sliderVal);

  const plotEval = useMemo(() => {
    if (config.kind !== "function_plot") return null;
    return evaluateFunctionPlot(
      config.evaluatorKey,
      safeSliderVal,
      config.min,
      config.max,
      config.customStudentExpr,
      config.customTrueExpr
    );
  }, [config, safeSliderVal]);

  const areaEval = useMemo(() => {
    if (config.kind !== "area_model") return null;
    return evaluateAreaModel(safeSliderVal, 3);
  }, [config.kind, safeSliderVal]);

  const traceEval = useMemo(() => {
    if (config.kind !== "trace_stepper") return null;
    return evaluateTraceStepper(config.evaluatorKey, safeSliderVal);
  }, [config, safeSliderVal]);

  const isBreaking =
    (plotEval?.divergesAtCurrent ?? false) ||
    (areaEval ? areaEval.missingArea > 0 : false) ||
    (traceEval?.diverges ?? false);

  const atBreakingAlready = Math.abs(safeSliderVal - safeBreakVal) < 1e-6;

  return (
    <div className="space-y-3">
      {/* Compact title + primary toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="font-display text-sm sm:text-base font-bold text-white">
          {config.title}
        </h3>
        <button
          type="button"
          onClick={() =>
            setSliderVal(atBreakingAlready ? safeDefaultVal : safeBreakVal)
          }
          className="btn-flash shrink-0 self-start sm:self-auto px-3 py-1.5 text-xs whitespace-nowrap"
        >
          {atBreakingAlready
            ? `Reset (${safeDefaultVal})`
            : `Trigger Break (${safeBreakVal})`}
        </button>
      </div>

      {/* Interactive slider */}
      <div className="rounded-xl border border-[#2a2c29] bg-[#161715] px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="counterexample-slider"
            className="font-mono text-xs font-semibold text-white"
          >
            {config.sliderLabel}:{" "}
            <span className="text-[#e4f85b] tabular-nums">{safeSliderVal}</span>
          </label>
          <span
            className={`rounded px-2 py-0.5 font-mono text-[10px] font-bold uppercase whitespace-nowrap ${
              isBreaking ? "bg-[#c8232c] text-white" : "bg-[#157a43] text-white"
            }`}
          >
            {isBreaking ? "CONTRADICTION" : "MASKS FLAW"}
          </span>
        </div>
        <input
          id="counterexample-slider"
          type="range"
          min={config.min}
          max={config.max}
          step={config.step}
          value={safeSliderVal}
          onChange={(e) => setSliderVal(clampVal(Number(e.target.value)))}
          className="mt-2 w-full accent-[#e4f85b] cursor-pointer"
        />
      </div>

      {/* MODE 1: FUNCTION PLOT */}
      {config.kind === "function_plot" && plotEval && (
        <div className="space-y-2.5">
          <div className="rounded-xl border border-[#2a2c29] bg-[#131412] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-1 px-1 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1.5 text-[#b4b7b1]">
                <span className="inline-block w-4 shrink-0 border-t-2 border-dashed border-[#9ca3af]" />
                {config.studentFormulaLabel}
              </span>
              <span className="inline-flex items-center gap-1.5 font-bold text-[#e4f85b]">
                <span className="inline-block w-4 shrink-0 border-t-[2.5px] border-[#e4f85b]" />
                {config.trueFormulaLabel}
              </span>
            </div>
            <svg
              viewBox="0 0 600 220"
              className="w-full h-auto block"
              role="img"
              aria-label="Comparison plot of student rule versus true mathematical function"
            >
              {(() => {
                const padL = 46;
                const padR = 20;
                const padT = 24;
                const padB = 26;
                const w = 600 - padL - padR;
                const h = 220 - padT - padB;
                const mapX = (x: number) =>
                  padL + ((x - config.min) / (config.max - config.min)) * w;
                const mapY = (y: number) =>
                  padT + h - ((y - plotEval.minY) / (plotEval.maxY - plotEval.minY)) * h;

                const zeroX = config.min <= 0 && config.max >= 0 ? mapX(0) : null;
                const zeroY = plotEval.minY <= 0 && plotEval.maxY >= 0 ? mapY(0) : null;

                const studentPath = plotEval.points
                  .map((p, idx) => `${idx === 0 ? "M" : "L"}${mapX(p.x).toFixed(1)},${mapY(p.studentY).toFixed(1)}`)
                  .join(" ");

                const trueSegments: string[] = [];
                let currentSeg = "";
                for (const p of plotEval.points) {
                  if (p.trueY === null) {
                    if (currentSeg) {
                      trueSegments.push(currentSeg);
                      currentSeg = "";
                    }
                  } else {
                    currentSeg += `${currentSeg ? "L" : "M"}${mapX(p.x).toFixed(1)},${mapY(p.trueY).toFixed(1)}`;
                  }
                }
                if (currentSeg) trueSegments.push(currentSeg);

                const curXpx = mapX(safeSliderVal);
                const pillX = Math.max(padL + 30, Math.min(600 - padR - 30, curXpx));
                const curStudentNum = Number(plotEval.currentStudentY);
                const curTrueNum = plotEval.currentTrueY.startsWith("UNDEFINED")
                  ? null
                  : Number(plotEval.currentTrueY);

                const fmtTick = (n: number) => (Math.abs(n) < 0.05 ? "0" : n.toFixed(0));

                return (
                  <>
                    <line x1={padL} y1={padT} x2={padL} y2={220 - padB} stroke="#2a2c29" strokeWidth="1" />
                    <text x={padL - 7} y={padT + 4} textAnchor="end" fill="#8c9089" fontSize="9" fontFamily="Martian Mono, monospace">
                      {fmtTick(plotEval.maxY)}
                    </text>
                    {zeroY !== null && Math.abs(zeroY - padT) > 18 && Math.abs(zeroY - (220 - padB)) > 18 && (
                      <text x={padL - 7} y={zeroY + 3} textAnchor="end" fill="#8c9089" fontSize="9" fontFamily="Martian Mono, monospace">
                        0
                      </text>
                    )}
                    <text x={padL - 7} y={220 - padB} textAnchor="end" fill="#8c9089" fontSize="9" fontFamily="Martian Mono, monospace">
                      {fmtTick(plotEval.minY)}
                    </text>

                    {zeroY !== null && (
                      <line x1={padL} y1={zeroY} x2={600 - padR} y2={zeroY} stroke="#2a2c29" strokeWidth="1.2" />
                    )}
                    {zeroX !== null && (
                      <line x1={zeroX} y1={padT} x2={zeroX} y2={220 - padB} stroke="#2a2c29" strokeWidth="1.2" />
                    )}

                    <line
                      x1={curXpx}
                      y1={padT}
                      x2={curXpx}
                      y2={220 - padB}
                      stroke={plotEval.divergesAtCurrent ? "#e4f85b" : "#4ade80"}
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                    <rect
                      x={pillX - 28}
                      y={padT - 19}
                      width="56"
                      height="16"
                      rx="4"
                      fill={plotEval.divergesAtCurrent ? "#e4f85b" : "#157a43"}
                    />
                    <text
                      x={pillX}
                      y={padT - 7.5}
                      textAnchor="middle"
                      fill={plotEval.divergesAtCurrent ? "#0d0e0d" : "#ffffff"}
                      fontSize="9.5"
                      fontFamily="Martian Mono, monospace"
                      fontWeight="700"
                    >
                      x={safeSliderVal}
                    </text>

                    <path d={studentPath} fill="none" stroke="#9ca3af" strokeWidth="2.2" strokeDasharray="6 4" />
                    {trueSegments.map((seg, i) => (
                      <path key={i} d={seg} fill="none" stroke="#e4f85b" strokeWidth="2.8" />
                    ))}

                    {(config.evaluatorKey === "removable_hole" || config.evaluatorKey === "limit_hole") && (
                      <circle cx={mapX(2)} cy={mapY(4)} r="6" fill="#131412" stroke="#f87171" strokeWidth="2.5" />
                    )}

                    {!Number.isNaN(curStudentNum) && curTrueNum !== null && plotEval.divergesAtCurrent && (
                      <line x1={curXpx} y1={mapY(curStudentNum)} x2={curXpx} y2={mapY(curTrueNum)} stroke="#f87171" strokeWidth="3" />
                    )}

                    {!Number.isNaN(curStudentNum) && (
                      <circle cx={curXpx} cy={mapY(curStudentNum)} r="5" fill="#d1d5db" stroke="#0e0f0e" strokeWidth="1.5" />
                    )}
                    {curTrueNum !== null ? (
                      <circle cx={curXpx} cy={mapY(curTrueNum)} r="5.5" fill="#e4f85b" stroke="#0e0f0e" strokeWidth="1.5" />
                    ) : (
                      <circle cx={curXpx} cy={mapY(curStudentNum)} r="7" fill="none" stroke="#f87171" strokeWidth="2.5" />
                    )}

                    <text x={padL} y={208} fill="#9ea39a" fontSize="9.5" fontFamily="Martian Mono, monospace">
                      x = {config.min}
                    </text>
                    {zeroX !== null && zeroX > padL + 60 && zeroX < 600 - padR - 60 && (
                      <text x={zeroX} y={208} textAnchor="middle" fill="#666964" fontSize="9" fontFamily="Martian Mono, monospace">
                        x = 0
                      </text>
                    )}
                    <text x={600 - padR} y={208} textAnchor="end" fill="#9ea39a" fontSize="9.5" fontFamily="Martian Mono, monospace">
                      x = {config.max}
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="grid grid-cols-2 gap-2.5 font-mono text-xs">
            <div className="rounded-lg border border-[#2a2c29] bg-[#161715] px-3 py-2">
              <div className="text-[10px] text-[#9ea39a] truncate">{config.studentFormulaLabel}</div>
              <div className="text-sm font-bold text-white mt-0.5 tabular-nums">{plotEval.currentStudentY}</div>
            </div>
            <div className="rounded-lg border border-[#e4f85b]/45 bg-[#20240b] px-3 py-2">
              <div className="text-[10px] text-[#e4f85b] truncate">{config.trueFormulaLabel}</div>
              <div className="text-sm font-bold text-white mt-0.5 tabular-nums">{plotEval.currentTrueY}</div>
            </div>
          </div>

          <div
            className={`rounded-lg border px-3 py-2 font-mono text-[10.5px] leading-relaxed ${
              plotEval.divergesAtCurrent
                ? "border-[#e4f85b]/45 bg-[#1a1d0b] text-white"
                : "border-[#2a2c29] bg-[#131412] text-[#b4b7b1]"
            }`}
          >
            {plotEval.verdictLine}
          </div>
        </div>
      )}

      {/* MODE 2: INTERACTIVE GEOMETRIC AREA MODEL */}
      {config.kind === "area_model" && areaEval && (
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center rounded-xl border border-[#2a2c29] bg-[#131412] p-4">
          <div className="sm:col-span-6 flex justify-center">
            <svg viewBox="0 0 220 220" className="w-44 h-44 block" role="img" aria-label="Geometric area decomposition of (x+3) squared">
              {(() => {
                const total = Math.max(1, areaEval.x + areaEval.c);
                const box = 176;
                const ox = 24;
                const oy = 26;

                if (areaEval.x === 0) {
                  return (
                    <>
                      <text x={ox + box / 2} y={16} textAnchor="middle" fill="#e4f85b" fontSize="10" fontFamily="Martian Mono, monospace">
                        x = 0 · side = 3
                      </text>
                      <rect x={ox} y={oy} width={box} height={box} fill="#1f211e" stroke="#4ade80" strokeWidth="2" />
                      <text x={ox + box / 2} y={oy + box / 2 - 4} textAnchor="middle" fill="#ffffff" fontSize="13" fontFamily="Martian Mono, monospace" fontWeight="700">
                        3² = 9
                      </text>
                      <text x={ox + box / 2} y={oy + box / 2 + 16} textAnchor="middle" fill="#9ea39a" fontSize="9" fontFamily="Martian Mono, monospace">
                        (drag x &gt; 0 to split)
                      </text>
                    </>
                  );
                }

                const xPx = Math.max(42, Math.min(box - 44, Math.round((areaEval.x / total) * box)));
                const cPx = box - xPx;

                return (
                  <>
                    <text x={ox + xPx / 2} y={16} textAnchor="middle" fill="#b4b7b1" fontSize="10" fontFamily="Martian Mono, monospace">
                      x={areaEval.x}
                    </text>
                    <text x={ox + xPx + cPx / 2} y={16} textAnchor="middle" fill="#e4f85b" fontSize="10" fontFamily="Martian Mono, monospace">
                      +{areaEval.c}
                    </text>
                    <rect x={ox} y={oy} width={xPx} height={xPx} fill="#1f211e" stroke="#8c9089" strokeWidth="1.5" />
                    <text x={ox + xPx / 2} y={oy + xPx / 2 + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="Martian Mono, monospace" fontWeight="700">
                      x²={areaEval.xSq}
                    </text>
                    <rect x={ox + xPx} y={oy} width={cPx} height={xPx} fill="#e4f85b" fillOpacity="0.22" stroke="#e4f85b" strokeWidth="2" />
                    <text x={ox + xPx + cPx / 2} y={oy + xPx / 2 + 4} textAnchor="middle" fill="#e4f85b" fontSize="10.5" fontFamily="Martian Mono, monospace" fontWeight="700">
                      +{areaEval.crossEach}
                    </text>
                    <rect x={ox} y={oy + xPx} width={xPx} height={cPx} fill="#e4f85b" fillOpacity="0.22" stroke="#e4f85b" strokeWidth="2" />
                    <text x={ox + xPx / 2} y={oy + xPx + cPx / 2 + 4} textAnchor="middle" fill="#e4f85b" fontSize="10.5" fontFamily="Martian Mono, monospace" fontWeight="700">
                      +{areaEval.crossEach}
                    </text>
                    <rect x={ox + xPx} y={oy + xPx} width={cPx} height={cPx} fill="#1f211e" stroke="#8c9089" strokeWidth="1.5" />
                    <text x={ox + xPx + cPx / 2} y={oy + xPx + cPx / 2 + 4} textAnchor="middle" fill="#ffffff" fontSize="11" fontFamily="Martian Mono, monospace" fontWeight="700">
                      9
                    </text>
                  </>
                );
              })()}
            </svg>
          </div>

          <div className="sm:col-span-6 space-y-2 font-mono text-xs">
            <div className="rounded-lg border border-[#2a2c29] bg-[#161715] p-2.5">
              <div className="text-[10px] text-[#9ea39a]">Student sum</div>
              <div className="text-base font-bold text-white tabular-nums">{areaEval.studentArea} sq units</div>
            </div>
            <div className={`rounded-lg border p-2.5 ${areaEval.missingArea > 0 ? "border-[#e4f85b]/50 bg-[#20240b]" : "border-[#157a43] bg-[#123320]/70"}`}>
              <div className="text-[10px] text-[#e4f85b]">2 Missing lime rectangles</div>
              <div className="text-base font-bold text-[#e4f85b] tabular-nums">
                {areaEval.missingArea > 0 ? `+${areaEval.missingArea} LOST` : "0 (masked at x = 0)"}
              </div>
            </div>
            <div className="text-[11px] text-[#b4b7b1]">
              Full ({areaEval.x}+3)² = <span className="text-white font-bold">{areaEval.trueArea}</span>
            </div>
          </div>
        </div>
      )}

      {/* MODE 3: CS EXECUTION TRACE STEPPER */}
      {config.kind === "trace_stepper" && traceEval && (
        <div className="space-y-2.5">
          <div className="overflow-x-auto rounded-xl border border-[#2a2c29] bg-[#131412]">
            <table className="w-full text-left font-mono text-[11px]">
              <thead className="border-b border-[#2a2c29] text-[#9ea39a]">
                <tr>
                  <th className="px-3 py-2">#</th>
                  <th className="px-3 py-2">Frame</th>
                  <th className="px-3 py-2">Stack</th>
                  <th className="px-3 py-2">Heap / Return</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222421]">
                {traceEval.frames.map((f) => (
                  <tr
                    key={f.step}
                    className={
                      f.status === "crash"
                        ? "bg-[#331416]/80 text-[#fca5a5]"
                        : f.status === "warning"
                          ? "bg-[#262b0b]/80 text-[#eefb9a]"
                          : "text-white"
                    }
                  >
                    <td className="px-3 py-1.5 tabular-nums text-[#9ea39a]">{f.step}</td>
                    <td className="px-3 py-1.5 font-bold whitespace-nowrap">{f.label}</td>
                    <td className="px-3 py-1.5">{f.stackState}</td>
                    <td className="px-3 py-1.5">{f.heapOrReturn}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 font-mono text-xs">
            <div className="rounded-lg border border-[#2a2c29] bg-[#161715] px-3 py-2">
              <div className="text-[10px] text-[#9ea39a]">Student Predicts</div>
              <div className="text-xs font-bold text-white mt-0.5">{traceEval.studentPrediction}</div>
            </div>
            <div className={`rounded-lg border px-3 py-2 ${traceEval.diverges ? "border-[#f87171]/60 bg-[#331416]/70" : "border-[#157a43] bg-[#123320]/70"}`}>
              <div className="text-[10px] text-[#e4f85b]">Actual Execution</div>
              <div className="text-xs font-bold text-white mt-0.5">{traceEval.actualOutcome}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
