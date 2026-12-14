"use client";

import { useMyCompetencyPoleContext } from "@/hooks/useCompetencyPoleContext";

/** Pole onboarding resources for the connected user (resolved by the API). */
export function useMyPoleResources() {
  const contextQuery = useMyCompetencyPoleContext();
  const context =
    contextQuery.data?.error || !contextQuery.data?.data
      ? null
      : contextQuery.data.data;

  const pole = context?.pole ?? null;
  const poleId = pole?.id ?? null;
  const poleLabel = pole?.name?.trim() || null;
  const canManagePoleDocuments = context?.canManageAttachments ?? false;

  return {
    poleId,
    poleLabel,
    pole,
    canManagePoleDocuments,
    hasPole: Boolean(poleId),
    isLoading: contextQuery.isPending,
    meError: contextQuery.data?.error === true,
  };
}