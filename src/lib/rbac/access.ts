import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

/** `'*'` = tout collaborateur authentifié (au moins un rôle effectif). */
export type RoleMatcher = "*" | string | { role: string; directionCode?: string };

function matchesAssignment(
  assignment: RoleAssignmentSummaryDto,
  matcher: Exclude<RoleMatcher, "*">,
): boolean {
  if (typeof matcher === "string") {
    return assignment.roleCode === matcher;
  }
  if (assignment.roleCode !== matcher.role) return false;
  if (matcher.directionCode) {
    return assignment.directionCode === matcher.directionCode;
  }
  return true;
}

function matchesMatcher(
  assignments: readonly RoleAssignmentSummaryDto[],
  roleCodes: readonly string[],
  matcher: RoleMatcher,
): boolean {
  if (matcher === "*") {
    return roleCodes.length > 0 || assignments.length > 0;
  }
  if (typeof matcher === "string") {
    if (roleCodes.includes(matcher)) return true;
    return assignments.some((a) => a.roleCode === matcher);
  }
  if (roleCodes.includes(matcher.role) && !matcher.directionCode) return true;
  return assignments.some((a) => matchesAssignment(a, matcher));
}

export function hasAnyRole(
  assignments: readonly RoleAssignmentSummaryDto[],
  roleCodes: readonly string[],
  allowed: readonly RoleMatcher[],
): boolean {
  if (allowed.length === 0) return true;
  return allowed.some((matcher) => matchesMatcher(assignments, roleCodes, matcher));
}