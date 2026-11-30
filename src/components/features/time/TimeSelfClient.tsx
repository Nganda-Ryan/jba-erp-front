"use client";

import { CalendarCheck, Clock, Palmtree, Wifi } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav } from "@/components/common/QueryTabNav";

const TABS = [
  {
    id: "presence",
    label: "Présence",
    href: "/time/me?tab=presence",
    icon: CalendarCheck,
    title: "Présence",
    description: "Aujourd’hui, historique et mes horaires.",
  },
  {
    id: "remote",
    label: "Télétravail",
    href: "/time/me?tab=remote",
    icon: Wifi,
    title: "Télétravail",
    description: "Plafond hebdomadaire, lundi au bureau, demandes.",
  },
  {
    id: "leave",
    label: "Congés & absences",
    href: "/time/me?tab=leave",
    icon: Palmtree,
    title: "Congés et absences",
    description: "Demandes, justificatifs sous 48 h, validation N+1.",
  },
  {
    id: "timesheets",
    label: "Timesheets",
    href: "/time/me?tab=timesheets",
    icon: Clock,
    title: "Timesheets",
    description: "Saisie quotidienne avant de partir.",
  },
] as const;

export function TimeSelfClient() {
  const searchParams = useSearchParams();
  const requested = searchParams.get("tab");
  const active =
    TABS.find((tab) => tab.id === requested) ?? TABS[0];

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel="Mon temps"
        tabs={TABS}
        activeId={active.id}
      />
      <ComingSoon title={active.title} description={active.description} />
    </div>
  );
}
