import type { Edge } from "@xyflow/react";

/** Node id plus ancestor ids along org-chart edges (for prototype-style path highlight). */
export function orgChartPathToRoot(nodeId: string, edges: Edge[]): Set<string> {
  const parentByTarget = new Map<string, string>();
  for (const edge of edges) {
    parentByTarget.set(edge.target, edge.source);
  }
  const path = new Set<string>();
  let current: string | undefined = nodeId;
  while (current) {
    path.add(current);
    current = parentByTarget.get(current);
  }
  return path;
}