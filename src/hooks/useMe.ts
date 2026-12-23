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
import type { ApiResponse } from "@/types/api-response";
import type { MeResponseDto } from "@/types/dto/users/users.dto";
import type { TelegramLinkStatusDto } from "@/services/telegram/telegram.service";

export const meQueryKey = ["me"] as const;
export const telegramStatusQueryKey = ["telegram", "me"] as const;

export async function invalidateMe(queryClient: QueryClient) {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: [...meQueryKey] }),
    queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
    queryClient.invalidateQueries({ queryKey: telegramStatusQueryKey }),
  ]);
}

function applyTelegramStatusToCaches(
  queryClient: QueryClient,
  status: TelegramLinkStatusDto,
) {
  queryClient.setQueryData<ApiResponse<TelegramLinkStatusDto>>(
    telegramStatusQueryKey,
    {
      error: false,
      code: null,
      detail: null,
      data: status,
    },
  );
  queryClient.setQueryData<ApiResponse<MeResponseDto>>(meQueryKey, (cached) => {
    if (!cached || cached.error || !cached.data) return cached;
    return {
      ...cached,
      data: {
        ...cached.data,
        telegramLinkedAt: status.telegramLinkedAt,
        telegramUsername: status.telegramUsername,
      },
    };
  });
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
    onSuccess: async (res) => {
      if (res.error || !res.data) return;
      applyTelegramStatusToCaches(queryClient, res.data);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...meQueryKey],
          refetchType: "none",
        }),
        queryClient.invalidateQueries({
          queryKey: telegramStatusQueryKey,
          refetchType: "none",
        }),
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
      ]);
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
