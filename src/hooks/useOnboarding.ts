"use client";

import { useMutation, useQueryClient, type QueryClient } from "@tanstack/react-query";

import { completeUserOnboardingAction } from "@/actions/users.actions";

function invalidateOnboarding(queryClient: QueryClient, userId: string) {
  void queryClient.invalidateQueries({ queryKey: ["org-profiles", userId] });
  void queryClient.invalidateQueries({ queryKey: ["users"] });
}

export function useCompleteUserOnboarding(userId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => completeUserOnboardingAction(userId),
    onSuccess: async (res) => {
      if (!res.error) invalidateOnboarding(queryClient, userId);
    },
  });
}