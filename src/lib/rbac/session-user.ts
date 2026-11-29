import "server-only";

import { cache } from "react";

import { authenticationService } from "@/services/auth/authentication.service";
import { getServerSessionPayload } from "@/lib/session";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

export const getCachedAppUser = cache(async (): Promise<MeResponseDto | null> => {
  const session = await getServerSessionPayload();
  if (!session) return null;

  const user = session.user;
  if (user.roleAssignments?.length) {
    return {
      userId: user.userId,
      email: user.email,
      fullName: user.fullName,
      timezone: user.timezone,
      isActive: user.isActive,
      roles: session.user.roles.length ? session.user.roles : session.roles,
      roleAssignments: user.roleAssignments,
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
      roles: session.roles,
      roleAssignments: session.roleAssignments ?? [],
      org: user.org,
    };
  }
});