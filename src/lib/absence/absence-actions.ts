import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import {
  hasEffectivePermission,
} from "@/lib/permissions/effective-permission";
import {
  PERMISSION_LEAVE_REQUESTS_READ,
  PERMISSION_LEAVE_REQUESTS_WRITE,
} from "@/lib/permissions/request-permissions";
import { hasGlobalCatalogPermission } from "@/lib/requests/team-requests-access";
import { ROLE } from "@/lib/rbac/roles";
import type { AbsenceDto } from "@/types/dto/absence/absences.dto";

/** `leave_requests:write` au périmètre global : déclaration pour tout collaborateur (catalogue). */
export function canDeclareAbsenceForAnyUser(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return hasGlobalCatalogPermission(permissions, [
    PERMISSION_LEAVE_REQUESTS_WRITE,
  ]);
}

/** Affiche le sélecteur collaborateur (annuaire catalogue). */
export function canDeclareAbsenceForOthers(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return canDeclareAbsenceForAnyUser(permissions);
}

/** Cible autorisée côté UI ; l’API applique soi-même ou ASS_ADMIN / GERANT. */
export function canDeclareAbsenceForUser(
  targetUserId: string,
  currentUserId: string,
  permissions: readonly EffectivePermissionLike[],
): boolean {
  if (targetUserId === currentUserId) return true;
  return canDeclareAbsenceForAnyUser(permissions);
}

export function canProxyAbsenceCreate(
  permissions: readonly EffectivePermissionLike[],
): boolean {
  return canDeclareAbsenceForOthers(permissions);
}

/** Annulation : titulaire actuel (`assignedToUserId`) ou écriture catalogue globale. */
export function canCancelAbsence(
  absence: AbsenceDto,
  currentUserId: string,
  permissions: readonly EffectivePermissionLike[],
): boolean {
  if (absence.status !== "DECLARED") return false;
  if (absence.assignedToUserId && absence.assignedToUserId === currentUserId) {
    return true;
  }
  return canDeclareAbsenceForAnyUser(permissions);
}

/** Dépôt : titulaire ou `leave_requests:write` (tout périmètre, aligné core-api). */
export function canUploadAbsenceJustification(
  absence: AbsenceDto,
  currentUserId: string,
  permissions: readonly EffectivePermissionLike[],
): boolean {
  if (absence.status === "CANCELLED") return false;
  if (absence.userId === currentUserId) return true;
  return hasEffectivePermission(permissions, PERMISSION_LEAVE_REQUESTS_WRITE);
}

/** Téléchargement : titulaire ou `leave_requests:read`. */
export function canDownloadAbsenceJustification(
  absence: AbsenceDto,
  currentUserId: string,
  permissions: readonly EffectivePermissionLike[],
): boolean {
  const hasFile =
    absence.hasJustificationAttached ||
    absence.justificationState === "RECEIVED" ||
    Boolean(absence.justificationUploadedAt);
  if (!hasFile) return false;
  if (absence.userId === currentUserId) return true;
  return hasEffectivePermission(permissions, PERMISSION_LEAVE_REQUESTS_READ);
}

/** Aide régie : indicatif métier (pas un droit d’accès). */
export function isRegieCollaborator(roles: readonly string[]): boolean {
  return (
    roles.includes(ROLE.CONSULTANT_REGIE) || roles.includes(ROLE.REF_REGIE)
  );
}
