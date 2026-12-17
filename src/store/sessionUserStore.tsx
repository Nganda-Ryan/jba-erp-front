"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { MeResponseDto, RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";
import type { SessionUser } from "@/types/authTypes";

/** Stable fallbacks — never inline `?? []` in hooks or deps churn every render. */
const EMPTY_ROLES: string[] = [];
const EMPTY_ROLE_ASSIGNMENTS: RoleAssignmentSummaryDto[] = [];

const SessionUserContext = createContext<SessionUser | null>(null);
const SessionUserDispatchContext = createContext<
  (user: SessionUser | null) => void
>(() => {});

function toSessionUser(user: MeResponseDto): SessionUser {
  return {
    userId: user.userId,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    gender: user.gender,
    timezone: user.timezone,
    isActive: user.isActive,
    isProjectManager: user.isProjectManager,
    isPoleLead: user.isPoleLead,
    roles: user.roles,
    roleAssignments: user.roleAssignments,
    org: user.org,
    telegramLinkedAt: user.telegramLinkedAt,
    telegramUsername: user.telegramUsername,
  };
}

export function SessionUserProvider({
  children,
  initialMe = null,
}: {
  children: ReactNode;
  initialMe?: MeResponseDto | null;
}) {
  const [user, setUser] = useState<SessionUser | null>(() =>
    initialMe ? toSessionUser(initialMe) : null,
  );
  return (
    <SessionUserDispatchContext.Provider value={setUser}>
      <SessionUserContext.Provider value={user}>
        {children}
      </SessionUserContext.Provider>
    </SessionUserDispatchContext.Provider>
  );
}

/** Injects the cookie session into the client store without remounting the shell. */
export function SessionUserAssign({ user }: { user: MeResponseDto | null }) {
  const setUser = useContext(SessionUserDispatchContext);
  useLayoutEffect(() => {
    setUser(user ? toSessionUser(user) : null);
  }, [setUser, user]);
  return null;
}

export function useSessionUser() {
  return useContext(SessionUserContext);
}

export function useSessionRoles(): string[] {
  return useContext(SessionUserContext)?.roles ?? EMPTY_ROLES;
}

export function useSessionRoleAssignments() {
  return useContext(SessionUserContext)?.roleAssignments ?? EMPTY_ROLE_ASSIGNMENTS;
}

export function useSessionRequestHolderFlags() {
  const user = useContext(SessionUserContext);
  const isProjectManager = user?.isProjectManager ?? false;
  const isPoleLead = user?.isPoleLead ?? false;
  return useMemo(
    () => ({ isProjectManager, isPoleLead }),
    [isProjectManager, isPoleLead],
  );
}
