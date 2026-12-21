"use client";

import { Suspense, useMemo } from "react";
import { CalendarCheck, ClipboardList, Inbox } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  QueryTabNav,
  QueryTabNavSkeleton,
  type QueryTab,
} from "@/components/common/QueryTabNav";
import { PresenceSelfPanel } from "@/components/features/time/PresenceSelfPanel";
import { LeaveRequestsPanel } from "@/components/features/time/requests/LeaveRequestsPanel";
import { DailyActivitiesSelfPanel } from "@/components/features/time/timesheets/DailyActivitiesSelfPanel";
import { MonthlyTimesheetsSelfPanel } from "@/components/features/time/timesheets/MonthlyTimesheetsSelfPanel";
import { useCan } from "@/hooks/useCan";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { usePermissionsStore } from "@/store/permissionsStore";

type SelfTabId = "presence" | "requests" | "activities" | "timesheets";

function normalizeSelfTab(
  value: string | null,
  showPresence: boolean,
): SelfTabId {
  if (value === "timesheets") return "timesheets";
  if (value === "activities") return "activities";
  if (value === "requests" || value === "leave" || value === "remote") {
    return "requests";
  }
  if (value === "presence" && showPresence) return "presence";
  return showPresence ? "presence" : "requests";
}

function TimeSelfPageContent() {
  const searchParams = useSearchParams();
  const hydrated = useIsHydrated();
  const permissionsLoaded = usePermissionsStore((state) => state.loaded);
  const canReadAttendance = useCan(CATALOG_PERMISSION.attendanceRead);
  const permissionsPending = !hydrated || !permissionsLoaded;

  const showPresence = canReadAttendance;

  const tabs = useMemo((): QueryTab[] => {
    const next: QueryTab[] = [];
    if (showPresence) {
      next.push({
        id: "presence",
        label: t("time.me.tab.presence"),
        href: "/time/me?tab=presence",
        icon: CalendarCheck,
      });
    }
    next.push(
      {
        id: "requests",
        label: t("time.me.tab.requests"),
        href: "/time/me?tab=requests",
        icon: Inbox,
      },
      {
        id: "activities",
        label: t("time.me.tab.activities"),
        href: "/time/me?tab=activities",
        icon: ClipboardList,
      },
      {
        id: "timesheets",
        label: t("time.me.tab.timesheets"),
        href: "/time/me?tab=timesheets",
        icon: ClipboardList,
      },
    );
    return next;
  }, [showPresence]);

  const requested = normalizeSelfTab(searchParams.get("tab"), showPresence);
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0] ?? null;

  if (permissionsPending) {
    return (
      <div className="flex flex-col gap-3">
        <QueryTabNavSkeleton tabCount={4} />
      </div>
    );
  }

  if (!active) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {t("time.me.noTab")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel={t("time.me.tabs.aria")}
        tabs={tabs}
        activeId={active.id}
      />
      {active.id === "presence" ? <PresenceSelfPanel /> : null}
      {active.id === "requests" ? (
        <LeaveRequestsPanel mode="self" />
      ) : null}
      {active.id === "activities" ? <DailyActivitiesSelfPanel /> : null}
      {active.id === "timesheets" ? <MonthlyTimesheetsSelfPanel /> : null}
    </div>
  );
}

export default function TimeSelfPage() {
  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("time.me.title")}
        pageDescription={t("time.me.description")}
      />
      <Suspense fallback={<CatalogPageFallback />}>
        <TimeSelfPageContent />
      </Suspense>
    </div>
  );
}