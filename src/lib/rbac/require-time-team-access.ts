import "server-only";

import { redirect } from "next/navigation";

import { getMyEffectivePermissions } from "@/services/permissions/my-permissions.service";
import {
  canAccessTimeTeamPage,
  type TimeTeamAccessSnapshot,
} from "@/lib/requests/team-requests-access";
import { getCachedAppUser } from "@/lib/rbac/session-user";

/** Garde `/time/team` : permission catalogue ou relation N+1 (pas de rôle métier). */
export async function requireTimeTeamAccess(): Promise<TimeTeamAccessSnapshot> {
  const user = await getCachedAppUser();
  if (!user) redirect("/forbidden");

  const ledUserIds = user.ledUserIds ?? [];
  try {
    const { permissions } = await getMyEffectivePermissions();
    if (!canAccessTimeTeamPage(permissions, ledUserIds)) redirect("/forbidden");
    return { permissions, ledUserIds };
  } catch {
    if (ledUserIds.length === 0) redirect("/forbidden");
    return { permissions: [], ledUserIds };
  }
}