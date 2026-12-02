export type AuthzDataType =
  | "STRING"
  | "NUMBER"
  | "BOOLEAN"
  | "DATE"
  | "STRING_ARRAY";

export type AuthzAttributeSource = "user" | "resource" | "context";

export type PolicyEffect = "ALLOW" | "DENY";
export type PolicyMode = "ENFORCE" | "SHADOW";

export type AuthzActionDto = {
  code: string;
  label: string;
  resourceTypeCode: string;
  resourceTypeLabel: string;
  activeRuleCount: number;
  allowCount: number;
  denyCount: number;
};

export type AuthzAttributeDto = {
  code: string;
  label: string;
  source: AuthzAttributeSource;
  sourceLabel: string;
  dataType: AuthzDataType;
};

export type AuthzOperatorDto = {
  code: string;
  label: string;
  dataTypes: AuthzDataType[];
};

export type AuthzVocabularyDto = {
  action: string;
  attributes: AuthzAttributeDto[];
  operators: AuthzOperatorDto[];
};

export type PolicyConditionRightDto =
  | { kind: "attribute"; code: string }
  | { kind: "literal"; value: string | number | boolean | string[] };

export type PolicyConditionDto = {
  left: string;
  op: string;
  right: PolicyConditionRightDto;
};

export type PolicyDto = {
  id: string;
  name: string;
  action: string;
  effect: PolicyEffect;
  conditions: PolicyConditionDto[];
  message: string | null;
  mode: PolicyMode;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  invalidAttributeCodes?: string[];
};

export type CreatePolicyBodyDto = {
  name: string;
  action: string;
  effect: PolicyEffect;
  conditions: PolicyConditionDto[];
  message?: string | null;
};

export type UpdatePolicyBodyDto = {
  name: string;
  effect: PolicyEffect;
  conditions: PolicyConditionDto[];
  message?: string | null;
  updatedAt: string;
};

export type TogglePolicyBodyDto = {
  isActive: boolean;
  updatedAt: string;
};

export type PromotePolicyBodyDto = {
  mode: "ENFORCE";
  updatedAt: string;
};

export type PolicyValidateIssueDto = {
  index: number;
  message: string;
};

export type PolicyValidateResultDto = {
  ok: boolean;
  issues: PolicyValidateIssueDto[];
};

export type ShadowHitExampleDto = {
  at: string;
  actorLabel: string;
  resourceLabel: string;
  wouldHaveDenied: boolean;
};

export type ShadowHitsDto = {
  policyId: string;
  count: number;
  examples: ShadowHitExampleDto[];
};

export type PolicyHistoryEntryDto = {
  at: string;
  actorLabel: string;
  summary: string;
};
