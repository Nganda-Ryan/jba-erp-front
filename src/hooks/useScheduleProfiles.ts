"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  createScheduleProfileAction,
  deleteScheduleProfileAction,
  findAllScheduleProfilesAction,
  updateScheduleProfileAction,
} from "@/actions/schedule-profiles.actions";
import type {
  CreateScheduleProfileBodyDto,
  PatchScheduleProfileBodyDto,
} from "@/types/dto/organization/schedule-profile.dto";

const SCHEDULE_PROFILES_STALE_MS = 60 * 60 * 1000;
const profilesRootKey = ["schedule-profiles"] as const;

function invalidateProfiles(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...profilesRootKey] });
}

/** Liste partagée (fiche collaborateur + admin). */
export function useScheduleProfiles(enabled = true) {
  return useQuery({
    queryKey: [...profilesRootKey, "list"] as const,
    queryFn: () => findAllScheduleProfilesAction(),
    enabled,
    staleTime: SCHEDULE_PROFILES_STALE_MS,
  });
}

export function useScheduleProfileCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateScheduleProfileBodyDto) =>
      createScheduleProfileAction(body),
    onSuccess: (res) => {
      if (!res.error) invalidateProfiles(queryClient);
    },
  });
}

export function useScheduleProfileUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchScheduleProfileBodyDto) =>
      updateScheduleProfileAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateProfiles(queryClient);
    },
  });
}

export function useScheduleProfileDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteScheduleProfileAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateProfiles(queryClient);
    },
  });
}
