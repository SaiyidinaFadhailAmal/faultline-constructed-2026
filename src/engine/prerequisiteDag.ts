import {
  computeUpstreamHops,
  MISCONCEPTIONS,
  PREREQ_EDGES,
  PREREQ_NODES,
} from "@/data/ontology";

export interface DagIntegrityReport {
  valid: boolean;
  totalNodes: number;
  totalEdges: number;
  isAcyclic: boolean;
  invalidSchemas: string[];
}

/**
 * Finds the shortest directed path in PREREQ_EDGES from startId to targetId using BFS.
 */
export function findDirectedPath(startId: string, targetId: string): string[] {
  if (startId === targetId) return [startId];
  const adj = new Map<string, string[]>();
  for (const e of PREREQ_EDGES) {
    const list = adj.get(e.from) ?? [];
    list.push(e.to);
    adj.set(e.from, list);
  }
  const visited = new Set<string>([startId]);
  const queue: string[][] = [[startId]];
  while (queue.length > 0) {
    const path = queue.shift()!;
    const last = path[path.length - 1];
    for (const next of adj.get(last) ?? []) {
      if (next === targetId) return [...path, next];
      if (!visited.has(next)) {
        visited.add(next);
        queue.push([...path, next]);
      }
    }
  }
  return [startId, targetId];
}

/**
 * Verifies the 28-node prerequisite ontology is strictly a valid DAG (Kahn's algorithm)
 * and every misconception's affectedPath corresponds to real directed edges.
 */
export function validateOntologyIntegrity(): DagIntegrityReport {
  const nodeIds = new Set(PREREQ_NODES.map((n) => n.id));
  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();

  for (const id of nodeIds) {
    inDegree.set(id, 0);
    adj.set(id, []);
  }

  const edgeSet = new Set<string>();
  for (const e of PREREQ_EDGES) {
    edgeSet.add(`${e.from}->${e.to}`);
    if (nodeIds.has(e.from) && nodeIds.has(e.to)) {
      adj.get(e.from)!.push(e.to);
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1);
    }
  }

  // Kahn's topological sort cycle check
  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }
  let visitedCount = 0;
  while (queue.length > 0) {
    const u = queue.shift()!;
    visitedCount++;
    for (const v of adj.get(u) ?? []) {
      const nextDeg = (inDegree.get(v) ?? 1) - 1;
      inDegree.set(v, nextDeg);
      if (nextDeg === 0) queue.push(v);
    }
  }
  const isAcyclic = visitedCount === nodeIds.size;

  const invalidSchemas: string[] = [];
  for (const m of MISCONCEPTIONS) {
    if (!nodeIds.has(m.rootPrerequisiteId) || !nodeIds.has(m.surfaceNodeId)) {
      invalidSchemas.push(`${m.code}: unknown node id`);
      continue;
    }
    if (m.affectedPath[0] !== m.rootPrerequisiteId || m.affectedPath[m.affectedPath.length - 1] !== m.surfaceNodeId) {
      invalidSchemas.push(`${m.code}: path endpoints mismatch`);
      continue;
    }
    for (let i = 0; i < m.affectedPath.length - 1; i++) {
      if (!edgeSet.has(`${m.affectedPath[i]}->${m.affectedPath[i + 1]}`)) {
        invalidSchemas.push(`${m.code}: missing edge ${m.affectedPath[i]}->${m.affectedPath[i + 1]}`);
      }
    }
    const hops = computeUpstreamHops(m.rootPrerequisiteId, m.surfaceNodeId);
    if (hops < 1) {
      invalidSchemas.push(`${m.code}: zero hops`);
    }
  }

  return {
    valid: isAcyclic && invalidSchemas.length === 0,
    totalNodes: PREREQ_NODES.length,
    totalEdges: PREREQ_EDGES.length,
    isAcyclic,
    invalidSchemas,
  };
}
