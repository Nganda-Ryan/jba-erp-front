import "server-only";

import { apiPrivate } from "@/lib/api/client";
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

export async function getAuthzActions(): Promise<AuthzActionDto[]> {
  const { data } = await apiPrivate.get<AuthzActionDto[]>("api/v1/admin/authz/actions");
  return data;
}

export async function getAuthzVocabulary(action: string): Promise<AuthzVocabularyDto> {
  const { data } = await apiPrivate.get<AuthzVocabularyDto>("api/v1/admin/authz/vocabulary", {
    params: { action },
  });
  return data;
}

export async function getAuthzPolicies(action: string): Promise<PolicyDto[]> {
  const { data } = await apiPrivate.get<PolicyDto[]>("api/v1/admin/policies", {
    params: { action },
  });
  return data;
}

export async function validateAuthzPolicy(
  action: string,
  body: {
    effect: PolicyDto["effect"];
    conditions: PolicyDto["conditions"];
    message?: string | null;
  },
): Promise<PolicyValidateResultDto> {
  const { data } = await apiPrivate.post<PolicyValidateResultDto>(
    "api/v1/admin/policies/validate",
    body,
    { params: { action } },
  );
  return data;
}

export async function postAuthzPolicy(body: CreatePolicyBodyDto): Promise<PolicyDto> {
  const { data } = await apiPrivate.post<PolicyDto>("api/v1/admin/policies", body);
  return data;
}

export async function putAuthzPolicy(id: string, body: UpdatePolicyBodyDto): Promise<PolicyDto> {
  const { data } = await apiPrivate.put<PolicyDto>(`api/v1/admin/policies/${id}`, body);
  return data;
}

export async function patchAuthzPolicyToggle(
  id: string,
  body: TogglePolicyBodyDto,
): Promise<PolicyDto> {
  const { data } = await apiPrivate.patch<PolicyDto>(
    `api/v1/admin/policies/${id}/toggle`,
    body,
  );
  return data;
}

export async function patchAuthzPolicyPromote(
  id: string,
  body: PromotePolicyBodyDto,
): Promise<PolicyDto> {
  const { data } = await apiPrivate.patch<PolicyDto>(`api/v1/admin/policies/${id}/toggle`, body);
  return data;
}

export async function getAuthzShadowHits(id: string): Promise<ShadowHitsDto> {
  const { data } = await apiPrivate.get<ShadowHitsDto>(
    `api/v1/admin/policies/${id}/shadow-hits`,
  );
  return data;
}

export async function getAuthzPolicyHistory(id: string): Promise<PolicyHistoryEntryDto[]> {
  const { data } = await apiPrivate.get<PolicyHistoryEntryDto[]>(
    `api/v1/admin/policies/${id}/history`,
  );
  return data;
}