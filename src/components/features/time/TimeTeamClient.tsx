"use client";

import { CalendarCheck, ClipboardList, Inbox } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { QueryTabNav, QueryTabNavSkeleton } from "@/components/common/QueryTabNav";
import { PresenceTeamPanel } from "@/components/features/time/PresenceTeamPanel";
import { LeaveRequestsPanel } from "@/components/features/time/requests/LeaveRequestsPanel";
import { TimesheetsTeamPanel } from "@/components/features/time/timesheets/TimesheetsTeamPanel";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import {
  canAccessTeamPresenceTab,
  canAccessTeamRequests,
  canAccessTeamTimesheetsTab,
  type EffectivePermissionLike,
  type TimeTeamAccessSnapshot,
} from "@/lib/requests/team-requests-access";
import {
  useSessionRequestHolderFlags,
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

function normalizeTeamTab(value: string | null): string {
  if (value === "n145" || value === "monthly") return "presence";
  if (value === "regie") return "timesheets";
  if (value === "requests" || value === "timesheets" || value === "presence") {
    return value;
  }
  return "requests";
}

type TimeTeamClientProps = {
  access: TimeTeamAccessSnapshot;
};

export function TimeTeamClient({ access }: TimeTeamClientProps) {
  const searchParams = useSearchParams();
  const sessionHolder = useSessionRequestHolderFlags();
  const sessionRoles = useSessionRoles();
  const sessionAssignments = useSessionRoleAssignments();
  const hydrated = useIsHydrated();
  const permissionsQuery = useMyPermissions();
  // SSR has an empty query cache. A client navigation may already have
  // permissions, which would paint the tabs during hydration.
  const permissionsPending =
    !hydrated || (permissionsQuery.isPending && !permissionsQuery.data);

  const permissions = useMemo((): EffectivePermissionLike[] => {
    if (permissionsPending) return access.permissions;
    if (!permissionsQuery.data?.error && permissionsQuery.data?.data) {
      return permissionsQuery.data.data.permissions;
    }
    return access.permissions;
  }, [access.permissions, permissionsPending, permissionsQuery.data]);
  const holderFlags = {
    isProjectManager: sessionHolder.isProjectManager || access.isProjectManager,
    isPoleLead: sessionHolder.isPoleLead || access.isPoleLead,
  };
  const roles = sessionRoles.length > 0 ? sessionRoles : access.roles;
  const assignments =
    sessionAssignments.length > 0 ? sessionAssignments : access.assignments;

  const tabs = useMemo(
  () =>
    [
      {
        id: "presence" as const,
        label: "Présence",
        href: "/time/team?tab=presence",
        icon: CalendarCheck,
        title: "Présence équipe",
        description:
          "Filtre Jour (contrôle 9 h 45) ou Mois (registre avant le 5). Même registre, deux rythmes.",
        show: canAccessTeamPresenceTab(permissions),
      },
      {
        id: "requests" as const,
        label: "Demandes",
        href: "/time/team?tab=requests",
        icon: Inbox,
        title: "Demandes à décider",
        description:
          "Congés, absences et télétravail assignés au chef de projet, puis au lead de pôle.",
        show: canAccessTeamRequests(permissions, holderFlags),
      },
      {
        id: "timesheets" as const,
        label: "Timesheets",
        href: "/time/team?tab=timesheets",
        icon: ClipboardList,
        title: "Timesheets équipe",
        description:
          "Une validation : chef de projet (forfait / SaaS) ou référent régie (accord client).",
        show: canAccessTeamTimesheetsTab(assignments, roles),
      },
    ].filter((tab) => tab.show),
    [assignments, holderFlags, permissions, roles],
  );

  const requested = normalizeTeamTab(searchParams.get("tab"));
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0] ?? null;

  if (permissionsPending) {
    return (
      <div className="flex flex-col gap-3">
        <QueryTabNavSkeleton tabCount={3} />
      </div>
    );
  }

  if (!tabs.length) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Aucune vue équipe pour votre profil.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel="Équipe"
        tabs={tabs}
        activeId={active?.id ?? tabs[0].id}
      />
      {active?.id === "requests" ? (
        <LeaveRequestsPanel mode="team" />
      ) : active?.id === "timesheets" ? (
        <TimesheetsTeamPanel />
      ) : (
        <PresenceTeamPanel />
      )}
    </div>
  );
}