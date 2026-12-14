"use client";

import { CalendarCheck, ClipboardList, Inbox } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { PresenceSelfPanel } from "@/components/features/time/PresenceSelfPanel";
import { LeaveRequestsPanel } from "@/components/features/time/requests/LeaveRequestsPanel";

const TABS = [
  {
    id: "presence",
    label: "Présence",
    href: "/time/me?tab=presence",
    icon: CalendarCheck,
    title: "Présence",
    description:
      "Pointage du jour, historique, retards. Le détail se consulte ici après le scan au kiosque.",
  },
  {
    id: "requests",
    label: "Demandes",
    href: "/time/me?tab=requests",
    icon: Inbox,
    title: "Congés, absences et télétravail",
    description:
      "Une liste, filtre par type. Congé planifié, absence imprévue, jours de télétravail.",
  },
  {
    id: "timesheets",
    label: "Timesheets",
    href: "/time/me?tab=timesheets",
    icon: ClipboardList,
    title: "Timesheets",
    description: "Saisie quotidienne avant de partir. Rappel Bot à 17 h 30.",
  },
] as const;

function normalizeSelfTab(value: string | null): (typeof TABS)[number]["id"] {
  if (value === "timesheets") return "timesheets";
  if (value === "requests" || value === "leave" || value === "remote") {
    return "requests";
  }
  return "presence";
}

export function TimeSelfClient() {
  const searchParams = useSearchParams();
  const activeId = normalizeSelfTab(searchParams.get("tab"));
  const active = TABS.find((tab) => tab.id === activeId) ?? TABS[0];

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav ariaLabel="Personnel" tabs={TABS} activeId={active.id} />
      {active.id === "requests" ? (
        <LeaveRequestsPanel mode="self" />
      ) : active.id === "presence" ? (
        <PresenceSelfPanel />
      ) : (
        <ComingSoon title={active.title} description={active.description} />
      )}
    </div>
  );
}
