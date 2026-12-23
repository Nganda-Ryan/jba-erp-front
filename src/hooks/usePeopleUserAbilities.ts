"use client";

import { useCan } from "@/hooks/useCan";
import { useOrgProfileAbilities } from "@/hooks/useOrgProfileAbilities";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { canPerform } from "@/lib/rbac/allowed-actions";
import type { SessionUser } from "@/types/authTypes";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

/** Tab and action flags for a people user sheet (not page-level Guard). */
export function usePeopleUserAbilities(
  user: UserResponseDto | null,
  session: SessionUser | null,
) {
  const canWriteUsers = useCan(CATALOG_PERMISSION.usersWrite);
  const canReadRoles = useCan(CATALOG_PERMISSION.rolesRead);
  const canWriteRoles = useCan(CATALOG_PERMISSION.rolesWrite);
  const canReadSalary = useCan(CATALOG_PERMISSION.salaryRead);
  const canReadPayroll = useCan(CATALOG_PERMISSION.payrollRead);
  const canReadHrDossier = useCan(CATALOG_PERMISSION.hrRead);
  const canReadOnboarding = useCan(CATALOG_PERMISSION.onboardingRead);
  const canWriteOnboarding = useCan(CATALOG_PERMISSION.onboardingWrite);
  const canReadRoleDelegations = useCan(CATALOG_PERMISSION.roleDelegationsRead);
  const canWriteRoleDelegations = useCan(CATALOG_PERMISSION.roleDelegationsWrite);
  const orgProfile = useOrgProfileAbilities();

  const allowedActions = user?.allowedActions ?? [];
  const isSelf = Boolean(user && session && session.userId === user.userId);
  const canDesignateInterim =
    Boolean(user) &&
    (canPerform(USER_SHEET_ACTION.delegationCreate, allowedActions) ||
      canWriteRoleDelegations);

  return {
    isSelf,
    canEditAccount: canWriteUsers,
    canEditProfile: orgProfile.loaded && orgProfile.canEdit,
    canToggleStatus: canWriteUsers && !isSelf,
    canViewRoleAssignments: canReadRoles,
    canAssignRoles: canWriteRoles,
    canViewHr: canReadSalary || canReadPayroll || canReadHrDossier,
    canViewOnboarding:
      Boolean(user) &&
      (isSelf || canReadOnboarding || canWriteOnboarding),
    canDesignateInterim,
    canShowInterim:
      Boolean(user?.isPoleLead) && (isSelf || canReadRoleDelegations),
  };
}
