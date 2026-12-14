"use client";

import {
  createContext,
  useContext,
  useLayoutEffect,
  useState,
  type ReactNode,
} from "react";

import type { MeResponseDto } from "@/types/dto/users/users.dto";
import type { SessionUser } from "@/types/authTypes";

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
    isLead: user.isLead,
    ledUserIds: user.ledUserIds,
    roles: user.roles,
    roleAssignments: user.roleAssignments,
    org: user.org,
    telegramLinkedAt: user.telegramLinkedAt,
    telegramUsername: user.telegramUsername,
  };
}

export function SessionUserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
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
  return useContext(SessionUserContext)?.roles ?? [];
}

export function useSessionRoleAssignments() {
  return useContext(SessionUserContext)?.roleAssignments ?? [];
}

export function useSessionLedUserIds(): string[] {
  return useContext(SessionUserContext)?.ledUserIds ?? [];
}
