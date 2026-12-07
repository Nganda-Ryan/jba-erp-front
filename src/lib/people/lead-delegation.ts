import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

export const DELEGATABLE_LEAD_ROLE_CODES = new Set(["LEAD_COMP", "LEAD_COMPETENCE"]);

export function isDelegatableLeadRoleAssignment(
  roleCode: string,
  isDelegate: boolean,
): boolean {
  return DELEGATABLE_LEAD_ROLE_CODES.has(roleCode) && !isDelegate;
}

export function defaultDelegatableAssignmentId(
  assignments: RoleAssignmentSummaryDto[],
): string | null {
  for (const item of assignments) {
    if (
      isDelegatableLeadRoleAssignment(item.roleCode, item.isDelegate) &&
      item.assignmentId
    ) {
      return item.assignmentId;
    }
  }
  return null;
}