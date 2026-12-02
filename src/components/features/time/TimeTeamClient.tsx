"use client";

import { CalendarCheck, ClipboardList, Inbox } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { LeaveRequestsPanel } from "@/components/features/time/requests/LeaveRequestsPanel";
import { hasAnyRole } from "@/lib/rbac/access";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import {
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

const TABS = [
  {
    id: "presence",
    label: "Présence",
    href: "/time/team?tab=presence",
    icon: CalendarCheck,
    access: [
      ...ROUTE_ACCESS.attendanceTeam,
      ...ROUTE_ACCESS.attendanceMonthlyRead,
    ],
    title: "Présence équipe",
    description:
      "Filtre Jour (contrôle 9 h 45) ou Mois (registre avant le 5). Même registre, deux rythmes.",
  },
  {
    id: "requests",
    label: "Demandes",
    href: "/time/team?tab=requests&type=leave",
    icon: Inbox,
    access: [
      ...ROUTE_ACCESS.leavePending,
      ...ROUTE_ACCESS.remoteWorkPending,
      ...ROUTE_ACCESS.absencesTeam,
      ...ROUTE_ACCESS.leaveAll,
      ...ROUTE_ACCESS.absencesAll,
    ],
    title: "Demandes à décider",
    description:
      "Congés, absences et télétravail de l’équipe. Filtre par type. Validation N+1.",
  },
  {
    id: "timesheets",
    label: "Timesheets",
    href: "/time/team?tab=timesheets",
    icon: ClipboardList,
    access: [
      ...ROUTE_ACCESS.timesheetsReview,
      ...ROUTE_ACCESS.timesheetsClientValidation,
      ...ROUTE_ACCESS.timesheetsMonitoring,
    ],
    title: "Timesheets équipe",
    description:
      "Filtre Interne (CP / référent) ou Client régie (avant le 3). Mêmes feuilles de temps.",
  },
] as const;

function normalizeTeamTab(value: string | null): string {
  if (value === "n145" || value === "monthly") return "presence";
  if (value === "regie") return "timesheets";
  if (value === "requests" || value === "timesheets" || value === "presence") {
    return value;
  }
  return "presence";
}

export function TimeTeamClient() {
  const searchParams = useSearchParams();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();
  const visible = TABS.filter((tab) =>
    hasAnyRole(assignments, roles, tab.access),
  );
  const requested = normalizeTeamTab(searchParams.get("tab"));
  const active =
    visible.find((tab) => tab.id === requested) ?? visible[0] ?? null;

  if (!active) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        Aucune vue équipe pour votre poste.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel="Temps de l’équipe"
        tabs={visible}
        activeId={active.id}
      />
      {active.id === "requests" ? (
        <LeaveRequestsPanel mode="team" />
      ) : (
        <ComingSoon title={active.title} description={active.description} />
      )}
    </div>
  );
}
