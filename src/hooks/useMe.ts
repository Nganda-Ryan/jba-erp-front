"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  completeMyOnboardingAction,
  findMeAction,
} from "@/actions/users.actions";
import {
  createTelegramLinkTokenAction,
  getTelegramStatusAction,
  unlinkTelegramAction,
} from "@/actions/telegram.actions";

export const meQueryKey = ["me"] as const;
export const telegramStatusQueryKey = ["telegram", "me"] as const;

export async function invalidateMe(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [...meQueryKey] }),
    queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
    queryClient.invalidateQueries({ queryKey: telegramStatusQueryKey }),
  ]);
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

export function useTelegramLinkStatus(options: {
  enabled: boolean;
  refetchInterval?: number | false;
}) {
  return useQuery({
    queryKey: telegramStatusQueryKey,
    queryFn: () => getTelegramStatusAction(),
    enabled: options.enabled,
    staleTime: 0,
    refetchInterval: options.refetchInterval ?? false,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: "always",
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
