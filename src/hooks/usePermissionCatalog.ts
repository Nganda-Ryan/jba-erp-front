"use client";

import { useQuery } from "@tanstack/react-query";

import { getPermissionCatalogAction } from "@/actions/permissions.actions";

const PERMISSION_CATALOG_STALE_MS = 60 * 60 * 1000;

export function usePermissionCatalog(enabled = true) {
  return useQuery({
    queryKey: ["permissions", "catalog"] as const,
    queryFn: () => getPermissionCatalogAction(),
    enabled,
    staleTime: PERMISSION_CATALOG_STALE_MS,
  });
}