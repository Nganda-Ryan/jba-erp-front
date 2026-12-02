"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  completeMyOnboardingAction,
  createTelegramLinkTokenAction,
  findMeAction,
  unlinkTelegramAction,
} from "@/actions/users.actions";

export const meQueryKey = ["me"] as const;

export function invalidateMe(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...meQueryKey] });
  void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
}

export function useMe(options?: {
  enabled?: boolean;
  refetchInterval?: number | false;
}) {
  return useQuery({
    queryKey: meQueryKey,
    queryFn: async () => {
      const result = await findMeAction();
      if (result.error) {
        return result;
      }
      return result;
    },
    enabled: options?.enabled ?? true,
    refetchInterval: options?.refetchInterval,
  });
}

/** gcTime: 0 - le jeton ne doit jamais rester en cache React Query. */
export function useTelegramLinkToken() {
  return useMutation({
    mutationFn: () => createTelegramLinkTokenAction(),
    gcTime: 0,
  });
}

export function useUnlinkTelegram() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => unlinkTelegramAction(),
    onSuccess: (res) => {
      if (!res.error) invalidateMe(queryClient);
    },
  });
}

export function useCompleteMyOnboarding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => completeMyOnboardingAction(),
    onSuccess: (res) => {
      if (!res.error) invalidateMe(queryClient);
    },
  });
}
