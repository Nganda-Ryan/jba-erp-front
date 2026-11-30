"use client";

import { Clock, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav } from "@/components/common/QueryTabNav";

const TABS = [
  {
    id: "hours",
    label: "Horaires",
    href: "/admin/schedules?tab=hours",
    icon: Clock,
    title: "Horaires et calendriers",
    description: "Profils horaires, jours fériés, calendriers clients régie.",
  },
  {
    id: "telegram",
    label: "Telegram",
    href: "/admin/schedules?tab=telegram",
    icon: Send,
    title: "Telegram",
    description: "Groupe Présence, mots-clés Bonjour, rappels privés.",
  },
] as const;

export function SchedulesSettingsClient() {
  const searchParams = useSearchParams();
  const active =
    TABS.find((tab) => tab.id === searchParams.get("tab")) ?? TABS[0];

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel="Horaires et Telegram"
        tabs={TABS}
        activeId={active.id}
      />
      <ComingSoon title={active.title} description={active.description} />
    </div>
  );
}
