"use client";

import { CalendarCheck, ClipboardList, Inbox } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav, QueryTabNavSkeleton } from "@/components/common/QueryTabNav";
import { LeaveRequestsPanel } from "@/components/features/time/requests/LeaveRequestsPanel";
import { useMyPermissions } from "@/hooks/useMyPermissions";
import {
  canAccessTeamPresenceTab,
  canAccessTeamRequests,
  canAccessTeamTimesheetsTab,
  type EffectivePermissionLike,
  type TimeTeamAccessSnapshot,
} from "@/lib/requests/team-requests-access";
import { useSessionLedUserIds } from "@/store/sessionUserStore";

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
  const sessionLedUserIds = useSessionLedUserIds();
  const permissionsQuery = useMyPermissions();
  const permissions = useMemo((): EffectivePermissionLike[] => {
    if (!permissionsQuery.data?.error && permissionsQuery.data?.data) {
      return permissionsQuery.data.data.permissions;
    }
    return access.permissions;
  }, [access.permissions, permissionsQuery.data]);
  const ledUserIds =
    sessionLedUserIds.length > 0 ? sessionLedUserIds : access.ledUserIds;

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
          "Congés, absences et télétravail de vos N-1. Validation N+1 ou droit catalogue.",
        show: canAccessTeamRequests(permissions, ledUserIds),
      },
      {
        id: "timesheets" as const,
        label: "Timesheets",
        href: "/time/team?tab=timesheets",
        icon: ClipboardList,
        title: "Timesheets équipe",
        description:
          "Filtre Interne (CP / référent) ou Client régie (avant le 3). Mêmes feuilles de temps.",
        show: canAccessTeamTimesheetsTab(permissions),
      },
    ].filter((tab) => tab.show),
    [ledUserIds, permissions],
  );

  const requested = normalizeTeamTab(searchParams.get("tab"));
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0] ?? null;
  const permissionsPending = permissionsQuery.isPending && !permissionsQuery.data;

  if (permissionsPending) {
    return <QueryTabNavSkeleton tabCount={3} />;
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
      ) : active ? (
        <ComingSoon title={active.title} description={active.description} />
      ) : null}
    </div>
  );
}