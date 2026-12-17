"use client";

import { useQuery } from "@tanstack/react-query";

import { getPilotageDashboardAction } from "@/actions/pilotage.actions";
import type { PilotageDashboardQueryDto } from "@/types/dto/pilotage/pilotage-dashboard.dto";

const PILOTAGE_STALE_MS = 30_000;

export const pilotageQueryKey = ["pilotage"] as const;

export function usePilotageDashboard(query: PilotageDashboardQueryDto = {}) {
  return useQuery({
    queryKey: [...pilotageQueryKey, "dashboard", query.month ?? "current"] as const,
    queryFn: () => getPilotageDashboardAction(query),
    staleTime: PILOTAGE_STALE_MS,
  });
}