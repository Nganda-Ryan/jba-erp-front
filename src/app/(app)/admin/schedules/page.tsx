"use client";

import { CalendarDays, Clock } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, QueryTabNavSkeleton, type QueryTab } from "@/components/common/QueryTabNav";
import { SchedulesCalendarsTab } from "@/components/features/settings/schedules/SchedulesCalendarsTab";
import { SchedulesProfilesTab } from "@/components/features/settings/schedules/SchedulesProfilesTab";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan, useCanAccess } from "@/hooks/useCan";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

function AdminSchedulesSkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-label={t("layout.loading")}
    >
      <QueryTabNavSkeleton tabCount={2} />
      <div className="space-y-2 rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-9 w-full max-w-xs rounded-md" />
          <Skeleton className="h-9 w-36 rounded-md" />
        </div>
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}

export default function AdminSchedulesPage() {
  const searchParams = useSearchParams();
  const calendarsAccess = useCanAccess(CATALOG_PERMISSION.workCalendarsRead);
  const canReadProfiles = useCan(CATALOG_PERMISSION.scheduleProfilesRead);
  const canWriteCalendars = useCan(CATALOG_PERMISSION.workCalendarsWrite);
  const canWriteProfiles = useCan(CATALOG_PERMISSION.scheduleProfilesWrite);

  const canReadCalendars = calendarsAccess.allowed;
  const loaded = calendarsAccess.loaded;
  const allowed = canReadCalendars || canReadProfiles;

  const tabs: QueryTab[] = [];
  if (canReadCalendars) {
    tabs.push({
      id: "calendars",
      label: t("schedules.tab.calendars"),
      href: "/admin/schedules?tab=calendars",
      icon: CalendarDays,
    });
  }
  if (canReadProfiles) {
    tabs.push({
      id: "profiles",
      label: t("schedules.tab.profiles"),
      href: "/admin/schedules?tab=profiles",
      icon: Clock,
    });
  }

  const tabParam = searchParams.get("tab");
  const requestedTab = tabParam === "hours" || !tabParam ? "calendars" : tabParam;
  const activeTab = tabs.find((tab) => tab.id === requestedTab) ?? tabs[0] ?? null;

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("schedules.page.title")}
        pageDescription={t("schedules.page.description")}
      />

      <Guard
        loaded={loaded}
        allowed={allowed}
        loading={<AdminSchedulesSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {activeTab ? (
          <>
            <QueryTabNav
              ariaLabel={t("schedules.page.tabsAria")}
              tabs={tabs}
              activeId={activeTab.id}
            />
            {activeTab.id === "calendars" ? (
              <SchedulesCalendarsTab canWrite={canWriteCalendars} />
            ) : null}
            {activeTab.id === "profiles" ? (
              <SchedulesProfilesTab
                canWrite={canWriteProfiles}
                canReadCalendars={canReadCalendars}
              />
            ) : null}
          </>
        ) : null}
      </Guard>
    </div>
  );
}
