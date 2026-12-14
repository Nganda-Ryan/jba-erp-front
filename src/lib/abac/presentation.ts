import type { AuthzActionDto, PolicyDto } from "@/types/dto/authz/authz-policies.dto";

export function authzActionLabel(action: AuthzActionDto): string {
  return action.label;
}

export function policyDisplayName(policy: PolicyDto): string {
  return policy.name;
}
