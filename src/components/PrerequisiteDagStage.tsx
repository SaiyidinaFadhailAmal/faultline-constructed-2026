"use client";

import { useEffect, useMemo, useState } from "react";
import { PREREQ_EDGES, PREREQ_NODES } from "@/data/ontology";
import type { DiagnosticVerdict, MisconceptionSchema, PrerequisiteNode } from "@/lib/types";

interface Props {
  misconception: MisconceptionSchema;
  verdict: DiagnosticVerdict;
}

const NODE_W = 136;
const NODE_H = 38;
const HALF_W = NODE_W / 2;
const HALF_H = NODE_H / 2;

function buildEdgePath(from: PrerequisiteNode, to: PrerequisiteNode): string {
  if (from.tier === to.tier) {
    const down = to.y >= from.y;
    const y1 = down ? from.y + HALF_H : from.y - HALF_H;
    const y2 = down ? to.y - HALF_H - 3 : to.y + HALF_H + 3;
    return `M ${from.x} ${y1} L ${to.x} ${y2}`;
  }

  const x1 = from.x + HALF_W;
  const y1 = from.y;
  const x2 = to.x - HALF_W - 3;
  const y2 = to.y;

  if (to.tier - from.tier >= 2) {
    if (from.id === "C01" && to.id === "C06") {
      return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    let corridorY = (y1 + y2) / 2;
    if (from.id === "N04" && to.id === "N11") corridorY = 248;
    else if (from.id === "N04" && to.id === "N15") corridorY = 319;
    else if (from.id === "C04" && to.id === "C10") corridorY = 166;
    return `M ${x1} ${y1} C ${x1 + 48} ${corridorY}, ${x2 - 48} ${corridorY}, ${x2} ${y2}`;
  }

  const midX = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`;
}

export function PrerequisiteDagStage({ misconception, verdict }: Props) {
  const domainGroup: "math" | "cs" =
    misconception.domain === "cs_logic" ? "cs" : "math";

  const nodes = useMemo(
    () => PREREQ_NODES.filter((n) => n.domain === domainGroup),
    [domainGroup]
  );

  const nodeMap = useMemo(() => {
    const m = new Map<string, PrerequisiteNode>();
    for (const n of nodes) m.set(n.id, n);
    return m;
  }, [nodes]);

  const edges = useMemo(
    () => PREREQ_EDGES.filter((e) => nodeMap.has(e.from) && nodeMap.has(e.to)),
    [nodeMap]
  );

  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    misconception.rootPrerequisiteId
  );
  const [mobileGraphOpen, setMobileGraphOpen] = useState(false);

  useEffect(() => {
    setSelectedNodeId(misconception.rootPrerequisiteId);
  }, [misconception.rootPrerequisiteId]);

  const affectedSet = useMemo(
    () => new Set(misconception.affectedPath),
    [misconception.affectedPath]
  );

  const activeEdgeKeys = useMemo(() => {
    const keys = new Set<string>();
    for (let i = 0; i < misconception.affectedPath.length - 1; i++) {
      keys.add(`${misconception.affectedPath[i]}->${misconception.affectedPath[i + 1]}`);
    }
    return keys;
  }, [misconception.affectedPath]);

  const activeNode =
    nodeMap.get(selectedNodeId) ??
    nodeMap.get(misconception.rootPrerequisiteId) ??
    nodes[0];

  const isRepaired = verdict === "TRUE_MASTERY";

  return (
    <div className="space-y-3">
      {/* Compact single-row header + legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[#9ea39a]">
          28-Node DAG · {domainGroup === "math" ? "Math (18)" : "CS Logic (10)"} · Click any node
        </span>
        <div className="flex items-center gap-3 font-mono text-[10px]">
          <span className="inline-flex items-center gap-1.5 text-[#e4f85b]">
            <span className="h-2 w-2 rounded-xs bg-[#e4f85b]" />
            {isRepaired ? "Repaired" : "Root"}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[#f87171]">
            <span className="h-2 w-2 rounded-xs bg-[#f87171]" />
            Symptom
          </span>
        </div>
      </div>

      {/* Desktop & Mobile Toggleable Bezier SVG DAG (mobile gets horizontal pan toggle) */}
      <div
        className={`${
          mobileGraphOpen ? "block overflow-x-auto" : "hidden sm:block"
        } rounded-xl border border-[#2a2c29] bg-[#131412] p-2`}
      >
        <svg
          viewBox="0 0 760 392"
          className={`${mobileGraphOpen ? "min-w-[640px]" : "w-full"} sm:min-w-0 sm:w-full h-auto block select-none`}
          role="img"
          aria-label={`Prerequisite dependency graph highlighting root node ${misconception.rootPrerequisiteId}`}
        >
          <defs>
            <marker id="dag-arrow-muted" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#464943" />
            </marker>
            <marker id="dag-arrow-active" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#e4f85b" />
            </marker>
            <marker id="dag-arrow-repaired" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
              <path d="M 0 1 L 7 4 L 0 7 z" fill="#4ade80" />
            </marker>
          </defs>

          {(domainGroup === "math"
            ? ["FOUNDATIONS", "STRUCTURE", "FUNCTIONS", "CALCULUS"]
            : ["MEMORY/INDEX", "CONTROL/STACK", "FAILURE MODES", "INVARIANTS"]
          ).map((label, idx) => {
            const xs = domainGroup === "math" ? [88, 278, 474, 668] : [92, 282, 476, 668];
            return (
              <text
                key={label}
                x={xs[idx]}
                y={22}
                textAnchor="middle"
                fill="#8c9089"
                fontSize="9.5"
                fontFamily="Martian Mono, monospace"
                fontWeight="700"
              >
                {label}
              </text>
            );
          })}

          {edges
            .filter((e) => !activeEdgeKeys.has(`${e.from}->${e.to}`))
            .map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={buildEdgePath(from, to)}
                  fill="none"
                  stroke="#363934"
                  strokeWidth={1.35}
                  opacity={0.78}
                  markerEnd="url(#dag-arrow-muted)"
                />
              );
            })}

          {edges
            .filter((e) => activeEdgeKeys.has(`${e.from}->${e.to}`))
            .map((edge) => {
              const from = nodeMap.get(edge.from);
              const to = nodeMap.get(edge.to);
              if (!from || !to) return null;
              return (
                <path
                  key={`${edge.from}-${edge.to}`}
                  d={buildEdgePath(from, to)}
                  fill="none"
                  stroke={isRepaired ? "#4ade80" : "#e4f85b"}
                  strokeWidth={2.75}
                  strokeDasharray={!isRepaired ? "6 3" : undefined}
                  markerEnd={isRepaired ? "url(#dag-arrow-repaired)" : "url(#dag-arrow-active)"}
                />
              );
            })}

          {nodes.map((node) => {
            const isRoot = node.id === misconception.rootPrerequisiteId;
            const isSurface = node.id === misconception.surfaceNodeId;
            const onPath = affectedSet.has(node.id);
            const isSelected = activeNode?.id === node.id;

            let fill = "#1c1e1b";
            let stroke = "#454842";
            let textFill = "#d4d7d1";
            let codeFill = "#9ea39a";

            if (isRoot) {
              fill = isRepaired ? "#123320" : "#282e0a";
              stroke = isRepaired ? "#4ade80" : "#e4f85b";
              textFill = "#ffffff";
              codeFill = isRepaired ? "#4ade80" : "#e4f85b";
            } else if (isSurface) {
              fill = isRepaired ? "#123320" : "#351417";
              stroke = isRepaired ? "#4ade80" : "#f87171";
              textFill = "#ffffff";
              codeFill = isRepaired ? "#4ade80" : "#fca5a5";
            } else if (onPath) {
              fill = "#222614";
              stroke = isRepaired ? "#4ade80" : "#c8dc46";
              textFill = "#ffffff";
              codeFill = isRepaired ? "#4ade80" : "#e4f85b";
            }

            return (
              <g
                key={node.id}
                transform={`translate(${node.x - HALF_W}, ${node.y - HALF_H})`}
                onClick={() => setSelectedNodeId(node.id)}
                className="cursor-pointer"
              >
                <rect
                  width={NODE_W}
                  height={NODE_H}
                  rx="7"
                  fill={fill}
                  stroke={isSelected ? "#ffffff" : stroke}
                  strokeWidth={isSelected || isRoot || isSurface ? 2.1 : 1.25}
                />
                <text x="9" y="14.5" fill={codeFill} fontSize="9.2" fontFamily="Martian Mono, monospace" fontWeight="700">
                  {node.id}
                  {isRoot ? " · ROOT" : isSurface ? " · SYMPTOM" : ""}
                </text>
                <text x="9" y="29.5" fill={textFill} fontSize="11" fontFamily="Archivo, sans-serif" fontWeight={onPath ? "700" : "600"}>
                  {node.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Mobile path strip + Full 28-Node Graph toggle */}
      <div className="sm:hidden space-y-2 rounded-xl border border-[#2a2c29] bg-[#131412] p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {misconception.affectedPath.map((id, idx) => {
            const n = nodeMap.get(id);
            if (!n) return null;
            const isRoot = id === misconception.rootPrerequisiteId;
            const isSurface = id === misconception.surfaceNodeId;
            return (
              <div key={id} className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedNodeId(id)}
                  className={`rounded-md border px-2 py-1 font-mono text-[11px] font-semibold cursor-pointer ${
                    isRoot
                      ? "border-[#e4f85b] bg-[#262b0b] text-[#e4f85b]"
                      : isSurface
                        ? "border-[#f87171] bg-[#331416] text-[#fca5a5]"
                        : "border-[#454842] bg-[#1c1e1b] text-white"
                  }`}
                >
                  {n.id}: {n.shortLabel}
                </button>
                {idx < misconception.affectedPath.length - 1 && (
                  <span className="font-mono text-xs text-[#9ea39a]">→</span>
                )}
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setMobileGraphOpen((v) => !v)}
          className="font-mono text-[10.5px] font-bold text-[#e4f85b] underline underline-offset-4 cursor-pointer"
        >
          {mobileGraphOpen
            ? "Hide full 28-node graph"
            : `Inspect full ${domainGroup === "math" ? "18-node Math" : "10-node CS"} DAG (swipeable) →`}
        </button>
      </div>

      {/* Minimal node detail footer */}
      {activeNode && (
        <div className="rounded-xl border border-[#2a2c29] bg-[#161715] px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="min-w-0">
            <span className="font-mono font-bold text-[#e4f85b] mr-2">{activeNode.id}</span>
            <strong className="text-white">{activeNode.label}:</strong>{" "}
            <span className="text-[#b4b7b1]">{activeNode.summary}</span>
          </div>
          {activeNode.id !== misconception.rootPrerequisiteId && (
            <button
              type="button"
              onClick={() => setSelectedNodeId(misconception.rootPrerequisiteId)}
              className="shrink-0 self-start sm:self-center font-mono text-[10px] font-bold text-[#e4f85b] underline underline-offset-4 cursor-pointer"
            >
              Root ({misconception.rootPrerequisiteId})
            </button>
          )}
        </div>
      )}
    </div>
  );
}
