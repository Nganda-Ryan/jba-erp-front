"use client";

import { useCallback, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getPunchChallengeStatusAction,
  issuePunchChallengeAction,
} from "@/actions/punch.actions";

export const punchChallengeQueryKey = ["attendance", "punch-challenge"] as const;
export const punchChallengeIssuedKey = [
  "attendance",
  "punch-challenge",
  "issued",
] as const;

export function usePunchChallenge(enabled: boolean) {
  const queryClient = useQueryClient();
  const rotating = useRef(false);

  const issued = useQuery({
    queryKey: punchChallengeIssuedKey,
    queryFn: () => issuePunchChallengeAction(),
    enabled,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const status = useQuery({
    queryKey: punchChallengeQueryKey,
    queryFn: () => getPunchChallengeStatusAction(),
    enabled,
    staleTime: 0,
    refetchInterval: (query) => {
      const current = query.state.data;
      if (!current || current.error) return false;
      return 1_000;
    },
    refetchIntervalInBackground: true,
  });

  const rotate = useCallback(async () => {
    if (rotating.current) return;
    rotating.current = true;
    try {
      await queryClient.invalidateQueries({ queryKey: punchChallengeIssuedKey });
      await queryClient.invalidateQueries({ queryKey: punchChallengeQueryKey });
    } finally {
      rotating.current = false;
    }
  }, [queryClient]);

  return { issued, status, rotate };
}
