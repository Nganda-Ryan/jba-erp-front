import type { RoleMatcher } from "@/lib/rbac/access";
import { hasAnyRole } from "@/lib/rbac/access";
import { ROLE } from "@/lib/rbac/roles";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";
import type { LeaveRequestDto } from "@/types/dto/leave/leave-requests.dto";

/** Rôles autorisés à saisir / déroger pour autrui (ERP-47). */
export const LEAVE_PROXY_ROLES: readonly RoleMatcher[] = [
  ROLE.LEAD_COMP,
  ROLE.ASS_ADMIN,
  ROLE.GERANT,
  ROLE.SYS_ADMIN,
];

export function canProxyLeaveCreate(
  assignments: readonly RoleAssignmentSummaryDto[],
  roles: readonly string[],
): boolean {
  return hasAnyRole(assignments, roles, LEAVE_PROXY_ROLES);
}

export function canUpdateLeaveRequest(
  request: LeaveRequestDto,
  currentUserId: string,
  canProxy: boolean,
): boolean {
  if (request.status !== "PENDING") return false;
  return request.userId === currentUserId || canProxy;
}

export function canDecideLeaveRequest(
  request: LeaveRequestDto,
  currentUserId: string,
  canDecide: boolean,
): boolean {
  if (!canDecide) return false;
  if (request.status !== "PENDING") return false;
  return request.userId !== currentUserId;
}

export function canCancelLeaveRequest(
  request: LeaveRequestDto,
  currentUserId: string,
  canProxy: boolean,
): boolean {
  if (request.status !== "PENDING" && request.status !== "APPROVED") {
    return false;
  }
  return request.userId === currentUserId || canProxy;
}
