"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  getAuthzActions,
  getAuthzPolicies,
  getAuthzPolicyHistory,
  getAuthzShadowHits,
  getAuthzVocabulary,
  patchAuthzPolicyPromote,
  patchAuthzPolicyToggle,
  postAuthzPolicy,
  putAuthzPolicy,
  validateAuthzPolicy,
} from "@/services/authz/policies.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  AuthzActionDto,
  AuthzVocabularyDto,
  CreatePolicyBodyDto,
  PolicyDto,
  PolicyHistoryEntryDto,
  PolicyValidateResultDto,
  PromotePolicyBodyDto,
  ShadowHitsDto,
  TogglePolicyBodyDto,
  UpdatePolicyBodyDto,
} from "@/types/dto/authz/authz-policies.dto";

async function assertPolicyManage() {
  await requireCatalogPermissionForAction(CATALOG_PERMISSION.policyManage);
}

export async function listAuthzActionsAction(): Promise<ApiResponse<AuthzActionDto[]>> {
  return handleApi(() => getAuthzActions());
}

export async function getAuthzVocabularyAction(
  action: string,
): Promise<ApiResponse<AuthzVocabularyDto>> {
  return handleApi(() => getAuthzVocabulary(action));
}

export async function listAuthzPoliciesAction(
  action: string,
): Promise<ApiResponse<PolicyDto[]>> {
  return handleApi(() => getAuthzPolicies(action));
}

export async function validateAuthzPolicyAction(
  action: string,
  body: {
    effect: PolicyDto["effect"];
    conditions: PolicyDto["conditions"];
    message?: string | null;
  },
): Promise<ApiResponse<PolicyValidateResultDto>> {
  return handleApi(async () => {
    await assertPolicyManage();
    return validateAuthzPolicy(action, body);
  });
}

export async function createAuthzPolicyAction(
  body: CreatePolicyBodyDto,
): Promise<ApiResponse<PolicyDto>> {
  return handleApi(async () => {
    await assertPolicyManage();
    return postAuthzPolicy(body);
  });
}

export async function updateAuthzPolicyAction(
  id: string,
  body: UpdatePolicyBodyDto,
): Promise<ApiResponse<PolicyDto>> {
  return handleApi(async () => {
    await assertPolicyManage();
    return putAuthzPolicy(id, body);
  });
}

export async function toggleAuthzPolicyAction(
  id: string,
  body: TogglePolicyBodyDto,
): Promise<ApiResponse<PolicyDto>> {
  return handleApi(async () => {
    await assertPolicyManage();
    return patchAuthzPolicyToggle(id, body);
  });
}

export async function promoteAuthzPolicyAction(
  id: string,
  body: PromotePolicyBodyDto,
): Promise<ApiResponse<PolicyDto>> {
  return handleApi(async () => {
    await assertPolicyManage();
    return patchAuthzPolicyPromote(id, body);
  });
}

export async function getAuthzShadowHitsAction(
  id: string,
): Promise<ApiResponse<ShadowHitsDto>> {
  return handleApi(() => getAuthzShadowHits(id));
}

export async function getAuthzPolicyHistoryAction(
  id: string,
): Promise<ApiResponse<PolicyHistoryEntryDto[]>> {
  return handleApi(() => getAuthzPolicyHistory(id));
}
