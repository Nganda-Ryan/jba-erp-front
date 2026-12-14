"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createAuthzPolicyAction,
  getAuthzPolicyHistoryAction,
  getAuthzShadowHitsAction,
  getAuthzVocabularyAction,
  listAuthzActionsAction,
  listAuthzPoliciesAction,
  promoteAuthzPolicyAction,
  toggleAuthzPolicyAction,
  updateAuthzPolicyAction,
  validateAuthzPolicyAction,
} from "@/actions/authz-policies.actions";
import type {
  CreatePolicyBodyDto,
  PolicyDto,
  PromotePolicyBodyDto,
  TogglePolicyBodyDto,
  UpdatePolicyBodyDto,
} from "@/types/dto/authz/authz-policies.dto";

const authzRootKey = ["authz"] as const;
const STALE_MS = 15_000;

export function useAuthzActions() {
  return useQuery({
    queryKey: [...authzRootKey, "actions"] as const,
    queryFn: () => listAuthzActionsAction(),
    staleTime: STALE_MS,
  });
}

export function useAuthzVocabulary(action: string) {
  return useQuery({
    queryKey: [...authzRootKey, "vocabulary", action] as const,
    queryFn: () => getAuthzVocabularyAction(action),
    enabled: action.length > 0,
    staleTime: 60_000,
  });
}

export function useAuthzPolicies(action: string) {
  return useQuery({
    queryKey: [...authzRootKey, "policies", action] as const,
    queryFn: () => listAuthzPoliciesAction(action),
    enabled: action.length > 0,
    staleTime: STALE_MS,
  });
}

export function useAuthzShadowHits(policyId: string, enabled: boolean) {
  return useQuery({
    queryKey: [...authzRootKey, "shadow", policyId] as const,
    queryFn: () => getAuthzShadowHitsAction(policyId),
    enabled: enabled && policyId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useAuthzPolicyHistory(policyId: string, enabled: boolean) {
  return useQuery({
    queryKey: [...authzRootKey, "history", policyId] as const,
    queryFn: () => getAuthzPolicyHistoryAction(policyId),
    enabled: enabled && policyId.length > 0,
    staleTime: STALE_MS,
  });
}

function useInvalidateAuthz() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: [...authzRootKey] });
  };
}

export function useAuthzPolicyValidate() {
  return useMutation({
    mutationFn: (input: {
      action: string;
      effect: PolicyDto["effect"];
      conditions: PolicyDto["conditions"];
      message?: string | null;
    }) =>
      validateAuthzPolicyAction(input.action, {
        effect: input.effect,
        conditions: input.conditions,
        message: input.message,
      }),
  });
}

export function useAuthzPolicyCreate() {
  const invalidate = useInvalidateAuthz();
  return useMutation({
    mutationFn: (body: CreatePolicyBodyDto) => createAuthzPolicyAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useAuthzPolicyUpdate() {
  const invalidate = useInvalidateAuthz();
  return useMutation({
    mutationFn: (input: { id: string; body: UpdatePolicyBodyDto }) =>
      updateAuthzPolicyAction(input.id, input.body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useAuthzPolicyToggle() {
  const invalidate = useInvalidateAuthz();
  return useMutation({
    mutationFn: (input: { id: string; body: TogglePolicyBodyDto }) =>
      toggleAuthzPolicyAction(input.id, input.body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}

export function useAuthzPolicyPromote() {
  const invalidate = useInvalidateAuthz();
  return useMutation({
    mutationFn: (input: { id: string; body: PromotePolicyBodyDto }) =>
      promoteAuthzPolicyAction(input.id, input.body),
    onSuccess: async (res) => {
      if (!res.error) await invalidate();
    },
  });
}
