import type { RoleMatcher } from "@/lib/rbac/access";
import { hasAnyRole } from "@/lib/rbac/access";
import { ROLE } from "@/lib/rbac/roles";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";
import type { AbsenceDto } from "@/types/dto/absence/absences.dto";

/** Rôles autorisés à déclarer pour autrui (ERP-48). */
export const ABSENCE_PROXY_ROLES: readonly RoleMatcher[] = [
  ROLE.LEAD_COMP,
  ROLE.ASS_ADMIN,
  ROLE.GERANT,
  ROLE.SYS_ADMIN,
];

/** Téléchargement hors N+1 : propriétaire ou rôles vue globale. */
const DOWNLOAD_ROLES: readonly RoleMatcher[] = [...ROUTE_ACCESS.absencesAll];

export function canProxyAbsenceCreate(
  assignments: readonly RoleAssignmentSummaryDto[],
  roles: readonly string[],
): boolean {
  return hasAnyRole(assignments, roles, ABSENCE_PROXY_ROLES);
}

export function canCancelAbsence(
  absence: AbsenceDto,
  currentUserId: string,
  canProxy: boolean,
): boolean {
  if (absence.status !== "DECLARED") return false;
  return absence.userId === currentUserId || canProxy;
}

export function canUploadAbsenceJustification(
  absence: AbsenceDto,
  currentUserId: string,
  canProxy: boolean,
): boolean {
  if (absence.status === "CANCELLED") return false;
  return absence.userId === currentUserId || canProxy;
}

export function canDownloadAbsenceJustification(
  absence: AbsenceDto,
  currentUserId: string,
  assignments: readonly RoleAssignmentSummaryDto[],
  roles: readonly string[],
): boolean {
  const hasFile =
    absence.justificationState === "RECEIVED" ||
    Boolean(absence.justificationUploadedAt);
  if (!hasFile) return false;
  if (absence.userId === currentUserId) return true;
  return hasAnyRole(assignments, roles, DOWNLOAD_ROLES);
}

export function isRegieCollaborator(roles: readonly string[]): boolean {
  return (
    roles.includes(ROLE.CONSULTANT_REGIE) || roles.includes(ROLE.REF_REGIE)
  );
}
