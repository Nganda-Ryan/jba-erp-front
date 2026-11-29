"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  findOrgMemberProfileAction,
  updateOrgMemberProfileAction,
} from "@/actions/org-profiles.actions";
import type { UpdateOrgMemberProfileBodyDto } from "@/types/dto/organization/org-member-profile.dto";

const orgProfilesRootKey = ["org-profiles"] as const;
const PROFILE_STALE_MS = 30_000;

export function useOrgMemberProfile(userId: string, enabled = true) {
  return useQuery({
    queryKey: [...orgProfilesRootKey, userId] as const,
    queryFn: () => findOrgMemberProfileAction(userId),
    enabled: enabled && userId.length > 0,
    staleTime: PROFILE_STALE_MS,
  });
}

export function useOrgMemberProfileUpdate(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UpdateOrgMemberProfileBodyDto) =>
      updateOrgMemberProfileAction(userId, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({
          queryKey: [...orgProfilesRootKey, userId],
        });
        await queryClient.invalidateQueries({ queryKey: ["users"] });
      }
    },
  });
}