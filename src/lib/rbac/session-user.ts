import "server-only";

import { cache } from "react";

import { authenticationService } from "@/services/auth/authentication.service";
import { getServerSessionPayload } from "@/lib/session";
import type { SessionUser } from "@/types/authTypes";
import type {
  MeResponseDto,
  RoleAssignmentSummaryDto,
} from "@/types/dto/users/users.dto";

function toMeFromSession(
  user: SessionUser,
  roles: string[],
  roleAssignments: RoleAssignmentSummaryDto[],
): MeResponseDto {
  return {
    userId: user.userId,
    email: user.email,
    firstName: user.firstName ?? user.fullName,
    lastName: user.lastName ?? user.fullName,
    fullName: user.fullName,
    gender: user.gender ?? null,
    timezone: user.timezone,
    isActive: user.isActive,
    isLead: user.isLead ?? false,
    ledUserIds: user.ledUserIds ?? [],
    roles,
    roleAssignments,
    org: user.org,
  };
}

export const getCachedAppUser = cache(async (): Promise<MeResponseDto | null> => {
  const session = await getServerSessionPayload();
  if (!session) return null;

  const user = session.user;
  const roles =
    session.user.roles.length > 0 ? session.user.roles : session.roles;
  const roleAssignments =
    user.roleAssignments?.length > 0
      ? user.roleAssignments
      : (session.roleAssignments ?? []);
  const hasRbacSnapshot = roles.length > 0 && roleAssignments.length > 0;
  if (hasRbacSnapshot) {
    return toMeFromSession(user, roles, roleAssignments);
  }

  try {
    return await authenticationService.getMe();
  } catch {
    return toMeFromSession(user, roles, roleAssignments);
  }
});