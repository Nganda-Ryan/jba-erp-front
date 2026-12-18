"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  closeAccessReviewCampaignAction,
  getAccessReviewItemsAction,
  getCurrentAccessReviewAction,
  patchAccessReviewItemAction,
} from "@/actions/access-reviews.actions";

const accessReviewsRootKey = ["access-reviews"] as const;
const STALE_MS = 30_000;

export function useCurrentAccessReview() {
  return useQuery({
    queryKey: [...accessReviewsRootKey, "current"] as const,
    queryFn: () => getCurrentAccessReviewAction(),
    staleTime: STALE_MS,
  });
}

export function useAccessReviewItems(campaignId: string | undefined) {
  return useQuery({
    queryKey: [...accessReviewsRootKey, "items", campaignId] as const,
    queryFn: () => getAccessReviewItemsAction(campaignId!),
    enabled: Boolean(campaignId),
    staleTime: STALE_MS,
  });
}

function useInvalidateAccessReviews() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: [...accessReviewsRootKey] });
  };
}

export function useAccessReviewItemUpdate() {
  const invalidate = useInvalidateAccessReviews();
  return useMutation({
    mutationFn: (input: {
      id: string;
      body: {
        status?: string;
        comment?: string | null;
        revokedAssignmentIds?: string[];
      };
    }) => patchAccessReviewItemAction(input.id, input.body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useCloseAccessReviewCampaign() {
  const invalidate = useInvalidateAccessReviews();
  return useMutation({
    mutationFn: (campaignId: string) => closeAccessReviewCampaignAction(campaignId),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}
