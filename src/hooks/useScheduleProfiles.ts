"use client";

import { useQuery } from "@tanstack/react-query";

import { findScheduleProfilesAction } from "@/actions/org-profiles.actions";

const SCHEDULE_PROFILES_STALE_MS = 60 * 60 * 1000;

export function useScheduleProfiles(enabled = true) {
  return useQuery({
    queryKey: ["schedule-profiles", "list"] as const,
    queryFn: () => findScheduleProfilesAction(),
    enabled,
    staleTime: SCHEDULE_PROFILES_STALE_MS,
  });
}