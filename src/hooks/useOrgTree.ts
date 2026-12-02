"use client";

import { useQuery } from "@tanstack/react-query";

import { findOrgTreeAction } from "@/actions/org-tree.actions";

const ORG_TREE_KEY = ["org-tree"] as const;
const STALE_MS = 5 * 60_000;

export function useOrgTree(enabled = true) {
  return useQuery({
    queryKey: ORG_TREE_KEY,
    queryFn: () => findOrgTreeAction(),
    enabled,
    staleTime: STALE_MS,
  });
}

export { ORG_TREE_KEY };