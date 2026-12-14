"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { MeResponseDto } from "@/types/dto/users/users.dto";
import type { SessionUser } from "@/types/authTypes";

const SessionUserContext = createContext<SessionUser | null>(null);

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

export function SessionUserHydrator({
  user,
  children,
}: {
  user: MeResponseDto | null;
  children: ReactNode;
}) {
  return (
    <SessionUserContext.Provider value={user ? toSessionUser(user) : null}>
      {children}
    </SessionUserContext.Provider>
  );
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
