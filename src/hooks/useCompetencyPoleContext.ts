"use client";

import { useQuery } from "@tanstack/react-query";

import {
  findMyCompetencyPoleContextAction,
  findUserCompetencyPoleContextAction,
} from "@/actions/users.actions";

export const myCompetencyPoleContextQueryKey = ["competency-pole", "me"] as const;

export function competencyPoleContextQueryKey(userId: string) {
  return ["competency-pole", userId] as const;
}

export function useMyCompetencyPoleContext(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: myCompetencyPoleContextQueryKey,
    queryFn: () => findMyCompetencyPoleContextAction(),
    enabled: options?.enabled ?? true,
  });
}

export function useUserCompetencyPoleContext(
  userId: string,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: competencyPoleContextQueryKey(userId),
    queryFn: () => findUserCompetencyPoleContextAction(userId),
    enabled: options?.enabled ?? Boolean(userId),
  });
}