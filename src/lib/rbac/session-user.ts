import "server-only";

import { cache } from "react";

import { authenticationService } from "@/services/auth/authentication.service";
import { getServerSessionPayload } from "@/lib/session";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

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
    return {
      userId: user.userId,
      email: user.email,
      fullName: user.fullName,
      timezone: user.timezone,
      isActive: user.isActive,
      roles,
      roleAssignments,
      org: user.org,
    };
  }

  try {
    return await authenticationService.getMe();
  } catch {
    return {
      userId: user.userId,
      email: user.email,
      fullName: user.fullName,
      timezone: user.timezone,
      isActive: user.isActive,
      roles,
      roleAssignments,
      org: user.org,
    };
  }
});