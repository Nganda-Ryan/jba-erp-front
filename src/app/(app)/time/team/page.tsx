"use client";

import { useMemo } from "react";
import { CalendarCheck, ClipboardList, Inbox } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  QueryTabNav,
  QueryTabNavSkeleton,
  type QueryTab,
} from "@/components/common/QueryTabNav";
import { PresenceTeamPanel } from "@/components/features/time/PresenceTeamPanel";
import { LeaveRequestsPanel } from "@/components/features/time/requests/LeaveRequestsPanel";
import { DailyActivitiesTeamPanel } from "@/components/features/time/timesheets/DailyActivitiesTeamPanel";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { useEffectivePermissions, usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import {
  canAccessTeamPresenceTab,
  canAccessTeamRequests,
  canAccessTeamTimesheetsTab,
  canAccessTimeTeamPage,
} from "@/lib/requests/team-requests-access";
import {
  useSessionRequestHolderFlags,
  useSessionRoleAssignments,
  useSessionRoles,
  useSessionUser,
} from "@/store/sessionUserStore";

type TeamTabId = "presence" | "requests" | "timesheets";

function normalizeTeamTab(value: string | null): TeamTabId {
  if (value === "n145" || value === "monthly") return "presence";
  if (value === "regie") return "timesheets";
  if (
    value === "requests" ||
    value === "timesheets" ||
    value === "presence"
  ) {
    return value;
  }
  return "presence";
}

export default function TimeTeamPage() {
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const holderFlags = useSessionRequestHolderFlags();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();
  const hydrated = useIsHydrated();
  const permissionsLoaded = usePermissionsLoaded();
  const permissions = useEffectivePermissions();

  const loaded = hydrated && permissionsLoaded && session !== null;
  const allowed = loaded && canAccessTimeTeamPage(permissions, holderFlags, assignments, roles);

  const tabs = useMemo((): QueryTab[] => {
    const next: QueryTab[] = [];
    if (canAccessTeamPresenceTab(permissions)) {
      next.push({
        id: "presence",
        label: t("time.team.tab.presence"),
        href: "/time/team?tab=presence",
        icon: CalendarCheck,
      });
    }
    if (canAccessTeamRequests(permissions, holderFlags)) {
      next.push({
        id: "requests",
        label: t("time.team.tab.requests"),
        href: "/time/team?tab=requests",
        icon: Inbox,
      });
    }
    if (
      canAccessTeamTimesheetsTab(
        assignments,
        roles,
        holderFlags.isProjectManager,
        permissions,
      )
    ) {
      next.push({
        id: "timesheets",
        label: t("time.team.tab.timesheets"),
        href: "/time/team?tab=timesheets",
        icon: ClipboardList,
      });
    }
    return next;
  }, [assignments, holderFlags, permissions, roles]);

  const requested = normalizeTeamTab(searchParams.get("tab"));
  const active = tabs.find((tab) => tab.id === requested) ?? tabs[0] ?? null;

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("time.team.title")}
        pageDescription={t("time.team.description")}
      />
      <Guard
        loaded={loaded}
        allowed={allowed}
        loading={<QueryTabNavSkeleton tabCount={3} />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {!active ? (
          <p className="text-sm text-muted-foreground" role="status">
            {t("time.team.noTab")}
          </p>
        ) : (
          <>
            <QueryTabNav
              ariaLabel={t("time.team.tabs.aria")}
              tabs={tabs}
              activeId={active.id}
            />
            {active.id === "requests" ? <LeaveRequestsPanel mode="team" /> : null}
            {active.id === "timesheets" ? <DailyActivitiesTeamPanel /> : null}
            {active.id === "presence" ? <PresenceTeamPanel /> : null}
          </>
        )}
      </Guard>
    </div>
  );
}
