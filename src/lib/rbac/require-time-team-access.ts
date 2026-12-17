import "server-only";

import { redirect } from "next/navigation";

import { getMyEffectivePermissions } from "@/services/permissions/my-permissions.service";
import {
  canAccessTimeTeamPage,
  type TimeTeamAccessSnapshot,
} from "@/lib/requests/team-requests-access";
import { getCachedAppUser } from "@/lib/rbac/session-user";

/** Garde `/time/team` : PM / lead de pôle, présence, ou rôle de revue timesheets. */
export async function requireTimeTeamAccess(): Promise<TimeTeamAccessSnapshot> {
  const user = await getCachedAppUser();
  if (!user) redirect("/forbidden");

  const flags = {
    isProjectManager: user.isProjectManager ?? false,
    isPoleLead: user.isPoleLead ?? false,
  };
  const roles = user.roles ?? [];
  const assignments = user.roleAssignments ?? [];
  try {
    const { permissions } = await getMyEffectivePermissions();
    if (!canAccessTimeTeamPage(permissions, flags, assignments, roles)) {
      redirect("/forbidden");
    }
    return { permissions, ...flags, roles, assignments };
  } catch {
    if (!canAccessTimeTeamPage([], flags, assignments, roles)) {
      redirect("/forbidden");
    }
    return { permissions: [], ...flags, roles, assignments };
  }
}
