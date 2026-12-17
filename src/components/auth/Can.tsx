"use client";

import type { ReactNode } from "react";

import { useIsHydrated } from "@/hooks/useIsHydrated";
import { hasEveryRole, hasSomeRole } from "@/lib/rbac/roles";
import { useSessionRoles } from "@/store/sessionUserStore";

export function Can({
  role,
  rolesAny,
  rolesEvery,
  children,
  fallback = null,
}: {
  role?: string;
  rolesAny?: readonly string[];
  rolesEvery?: readonly string[];
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const hydrated = useIsHydrated();
  const roles = useSessionRoles();

  if (!hydrated) {
    return fallback;
  }

  const allowed =
    (role ? roles.includes(role) : true) &&
    (rolesAny ? hasSomeRole(roles, rolesAny) : true) &&
    (rolesEvery ? hasEveryRole(roles, rolesEvery) : true);

  return allowed ? children : fallback;
}
