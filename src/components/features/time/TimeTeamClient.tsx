"use client";

import {
  Briefcase,
  CalendarDays,
  ClipboardList,
  Inbox,
  Users,
} from "lucide-react";
import { useSearchParams } from "next/navigation";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { hasAnyRole } from "@/lib/rbac/access";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import {
  useSessionRoleAssignments,
  useSessionRoles,
} from "@/store/sessionUserStore";

const TABS = [
  {
    id: "n145",
    label: "Registre 9 h 45",
    href: "/time/team?tab=n145",
    icon: Users,
    access: ROUTE_ACCESS.attendanceTeam,
    title: "Registre 9 h 45",
    description: "Contrôle N+1 de la présence équipe.",
  },
  {
    id: "requests",
    label: "Demandes",
    href: "/time/team?tab=requests",
    icon: Inbox,
    access: ROUTE_ACCESS.leavePending,
    title: "Demandes",
    description: "Congés, absences et télétravail à décider.",
  },
  {
    id: "timesheets",
    label: "Timesheets",
    href: "/time/team?tab=timesheets",
    icon: ClipboardList,
    access: ROUTE_ACCESS.timesheetsReview,
    title: "Timesheets équipe",
    description: "Validation chef de projet et référent régie.",
  },
  {
    id: "regie",
    label: "Régie (le 3)",
    href: "/time/team?tab=regie",
    icon: Briefcase,
    access: ROUTE_ACCESS.timesheetsClientValidation,
    title: "Validation client régie",
    description: "Feuilles de temps à faire valider avant le 3.",
  },
  {
    id: "monthly",
    label: "Registre mensuel",
    href: "/time/team?tab=monthly",
    icon: CalendarDays,
    access: ROUTE_ACCESS.attendanceMonthlyRead,
    title: "Registre mensuel",
    description: "Consolidation Admin avant le 5.",
  },
] as const;

export function TimeTeamClient() {
  const searchParams = useSearchParams();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();
  const visible = TABS.filter((tab) =>
    hasAnyRole(assignments, roles, tab.access),
  );
  const requested = searchParams.get("tab");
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
      <ComingSoon title={active.title} description={active.description} />
    </div>
  );
}
