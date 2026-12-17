"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  findAllOrgConfigurationsAction,
  updateOrgConfigurationAction,
} from "@/actions/org-configurations.actions";
import type {
  OrgConfigurationCodeDto,
  PatchOrgConfigurationBodyDto,
} from "@/types/dto/organization/org-configuration.dto";

const ORG_CONFIGURATIONS_STALE_MS = 30_000;
const rootKey = ["org-configurations"] as const;
const remoteRequestsRootKey = ["remote-requests"] as const;

function invalidate(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...rootKey] });
  void queryClient.invalidateQueries({ queryKey: [...remoteRequestsRootKey] });
}

export function useOrgConfigurations(enabled = true) {
  return useQuery({
    queryKey: [...rootKey, "list"] as const,
    queryFn: () => findAllOrgConfigurationsAction(),
    enabled,
    staleTime: ORG_CONFIGURATIONS_STALE_MS,
  });
}

export function useOrgConfigurationUpdate(code: OrgConfigurationCodeDto) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchOrgConfigurationBodyDto) =>
      updateOrgConfigurationAction(code, body),
    onSuccess: async (res) => {
      if (!res.error) {
        await invalidate(queryClient);
      }
    },
  });
}