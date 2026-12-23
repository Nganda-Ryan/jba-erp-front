"use client";

import { useQuery } from "@tanstack/react-query";

import {
  findMyScheduleProfileAction,
  findOneScheduleProfileAction,
} from "@/actions/schedule-profiles.actions";

export function useScheduleProfile(id: string | null | undefined) {
  const profileId = id ?? "";
  return useQuery({
    queryKey: ["schedule-profiles", "detail", profileId] as const,
    queryFn: () => findOneScheduleProfileAction(profileId),
    enabled: profileId.length > 0,
  });
}

export function useMyScheduleProfile(enabled = true) {
  return useQuery({
    queryKey: ["me", "schedule-profile"] as const,
    queryFn: () => findMyScheduleProfileAction(),
    enabled,
  });
}
