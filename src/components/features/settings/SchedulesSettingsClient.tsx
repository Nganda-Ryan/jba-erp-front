"use client";

import { CalendarDays, Clock, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { ComingSoon } from "@/components/common/ComingSoon";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { SchedulesCalendarsTab } from "@/components/features/settings/schedules/SchedulesCalendarsTab";
import { t } from "@/i18n/t";

const TABS = [
  {
    id: "calendars",
    label: t("schedules.tab.calendars"),
    href: "/admin/schedules?tab=calendars",
    icon: CalendarDays,
  },
  {
    id: "profiles",
    label: t("schedules.tab.profiles"),
    href: "/admin/schedules?tab=profiles",
    icon: Clock,
  },
  {
    id: "telegram",
    label: t("schedules.tab.telegram"),
    href: "/admin/schedules?tab=telegram",
    icon: Send,
  },
] as const;

export function SchedulesSettingsClient() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const normalized =
    tabParam === "hours" || !tabParam ? "calendars" : tabParam;
  const active =
    TABS.find((tab) => tab.id === normalized) ?? TABS[0];

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel="Horaires et Telegram"
        tabs={TABS}
        activeId={active.id}
      />
      {active.id === "calendars" ? <SchedulesCalendarsTab /> : null}
      {active.id === "profiles" ? (
        <ComingSoon
          title={t("schedules.tab.profiles")}
          description={t("schedules.profiles.comingSoon")}
        />
      ) : null}
      {active.id === "telegram" ? (
        <ComingSoon
          title={t("schedules.tab.telegram")}
          description={t("schedules.telegram.comingSoon")}
        />
      ) : null}
    </div>
  );
}
