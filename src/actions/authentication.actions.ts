"use server";

import { handleApi } from "@/lib/api/handle-api";
import { getPostLoginRedirectPath } from "@/lib/routing/redirect-by-context";
import {
  createSession,
  defaultSessionExpiry,
  deleteSession,
} from "@/lib/session/session-cookie";
import { getServerSessionPayload } from "@/lib/session";
import { authenticationService } from "@/services/auth/authentication.service";
import type { SessionPayload } from "@/types/authTypes";
import type { MeResponseDto } from "@/types/dto/users/users.dto";

function toSessionPayload(me: MeResponseDto): SessionPayload {
  const roleAssignments = me.roleAssignments ?? [];
  return {
    email: me.email,
    roles: me.roles,
    roleAssignments,
    user: { ...me, roleAssignments },
    expiresAt: defaultSessionExpiry(),
  };
}

export async function authLoginAction(email: string) {
  return handleApi(async () => {
    const me = await authenticationService.getMeWithEmail(email);
    await createSession(toSessionPayload(me));
    return { me, redirectTo: getPostLoginRedirectPath() };
  });
}

export async function authLogoutAction() {
  return handleApi(async () => {
    await deleteSession();
    return { ok: true as const };
  });
}

export async function authGetMeAction() {
  return handleApi(async () => authenticationService.getMe());
}

export async function authRefreshSessionAction() {
  return handleApi(async () => {
    const me = await authenticationService.getMe();
    const current = await getServerSessionPayload();
    const payload = toSessionPayload(me);
    if (current?.expiresAt) {
      payload.expiresAt = new Date(current.expiresAt);
    }
    await createSession(payload);
    return { roles: me.roles, roleAssignments: me.roleAssignments ?? [] };
  });
}

export async function authGetSessionMetaAction() {
  return handleApi(async () => {
    const session = await getServerSessionPayload();
    if (!session) return null;
    return {
      email: session.email,
      roles: session.roles,
      roleAssignments: session.roleAssignments ?? session.user.roleAssignments ?? [],
      user: session.user,
      expiresAt:
        session.expiresAt instanceof Date
          ? session.expiresAt.toISOString()
          : String(session.expiresAt),
    };
  });
}
