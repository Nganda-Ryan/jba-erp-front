import "server-only";

import { redirect } from "next/navigation";

import { getMyEffectivePermissions } from "@/services/permissions/my-permissions.service";
import {
  canAccessTimeTeamPage,
  type TimeTeamAccessSnapshot,
} from "@/lib/requests/team-requests-access";
import { getCachedAppUser } from "@/lib/rbac/session-user";

/** Garde `/time/team` : N+1, présence N+1, ou rôle de revue / suivi timesheets. */
export async function requireTimeTeamAccess(): Promise<TimeTeamAccessSnapshot> {
  const user = await getCachedAppUser();
  if (!user) redirect("/forbidden");

  const ledUserIds = user.ledUserIds ?? [];
  const roles = user.roles ?? [];
  const assignments = user.roleAssignments ?? [];
  try {
    const { permissions } = await getMyEffectivePermissions();
    if (!canAccessTimeTeamPage(permissions, ledUserIds, assignments, roles)) {
      redirect("/forbidden");
    }
    return { permissions, ledUserIds, roles, assignments };
  } catch {
    if (!canAccessTimeTeamPage([], ledUserIds, assignments, roles)) {
      redirect("/forbidden");
    }
    return { permissions: [], ledUserIds, roles, assignments };
  }
}