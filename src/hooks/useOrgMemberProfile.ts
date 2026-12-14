"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  findOrgMemberProfileAction,
  updateOrgMemberProfileAction,
} from "@/actions/org-profiles.actions";
import { invalidatePolesDomain } from "@/hooks/useCompetencyPoles";
import type { UpdateOrgMemberProfileBodyDto } from "@/types/dto/organization/org-member-profile.dto";

const orgProfilesRootKey = ["org-profiles"] as const;
const PROFILE_STALE_MS = 30_000;

async function invalidateAfterOrgProfileSave(queryClient: QueryClient, userId: string) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [...orgProfilesRootKey, userId] }),
    queryClient.invalidateQueries({ queryKey: ["users"] }),
    invalidatePolesDomain(queryClient),
  ]);
}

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
      if (!res.error) await invalidateAfterOrgProfileSave(queryClient, userId);
    },
  });
}

export function useOrgMemberProfilePut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      userId,
      body,
    }: {
      userId: string;
      body: UpdateOrgMemberProfileBodyDto;
    }) => updateOrgMemberProfileAction(userId, body),
    onSuccess: async (res, { userId }) => {
      if (!res.error) await invalidateAfterOrgProfileSave(queryClient, userId);
    },
  });
}