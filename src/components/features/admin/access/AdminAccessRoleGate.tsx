"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { hasAnyRole } from "@/lib/rbac/access";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import {
  useSessionRoleAssignments,
  useSessionRoles,
  useSessionUser,
} from "@/store/sessionUserStore";

/** SYS_ADMIN, GERANT or ASS_ADMIN — same matrix as the Accès menu entry. */
export function AdminAccessRoleGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const user = useSessionUser();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();

  useEffect(() => {
    if (!user) return;
    if (!hasAnyRole(assignments, roles, ROUTE_ACCESS.adminAccess)) {
      router.replace("/forbidden");
    }
  }, [assignments, roles, router, user]);

  return children;
}
