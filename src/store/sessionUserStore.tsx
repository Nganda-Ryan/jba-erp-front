"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { SessionUser } from "@/types/authTypes";

const SessionUserContext = createContext<SessionUser | null>(null);

export function SessionUserHydrator({
  user,
  children,
}: {
  user: SessionUser | null;
  children: ReactNode;
}) {
  return (
    <SessionUserContext.Provider value={user}>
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
