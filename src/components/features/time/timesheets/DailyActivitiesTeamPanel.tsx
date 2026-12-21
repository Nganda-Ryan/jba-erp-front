"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Activity, Check, ClipboardCheck, Eye, Play, X } from "lucide-react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import {
  SidenavLayout,
  type SidenavItem,
} from "@/components/layout/SidenavLayout";
import {
  useDailyActivityClientValidate,
  useDailyActivityList,
  useDailyActivityReject,
  useDailyActivityValidate,
  useDailyActivityValidateWeek,
  useMonthlyTimesheetsGenerate,
} from "@/hooks/useDailyTimesheets";
import {
  useTimesheetDailyCheckList,
  useTimesheetDailyChecksRun,
} from "@/hooks/useTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCan } from "@/hooks/useCan";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { hasAnyRole } from "@/lib/rbac/access";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import {
  formatBusinessDateTime,
  todayBusinessDateInTimeZone,
  weekRange,
  weekStart,
} from "@/lib/time";
import { dailyActivityStatusLabel } from "@/lib/timesheets/daily-activity-status-label";
import { canReviewDailyActivity } from "@/lib/timesheets/daily-activity-row-actions";
import { isStaffingProject } from "@/lib/timesheets/timesheet-row-actions";
import { toDailyCheckDomainStatus } from "@/lib/timesheets/status";
import { formatShortDate } from "@/lib/utils";
import {
  useSessionRequestHolderFlags,
  useSessionRoleAssignments,
  useSessionRoles,
  useSessionUser,
} from "@/store/sessionUserStore";
import {
  DAILY_ACTIVITY_STATUSES,
  type DailyActivityDto,
  type DailyActivityStatusDto,
} from "@/types/dto/timesheets/daily-timesheets.dto";
import type { TimesheetDailyCheckDto } from "@/types/dto/timesheets/timesheets.dto";

type TeamView = "review" | "monitoring";
const DATE_FILTER_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseTeamView(value: string | null): TeamView {
  if (value === "monitoring") return "monitoring";
  return "review";
}

function parseStatus(value: string | null): DailyActivityStatusDto | undefined {
  const normalized = value?.toUpperCase();
  return DAILY_ACTIVITY_STATUSES.includes(normalized as DailyActivityStatusDto)
    ? (normalized as DailyActivityStatusDto)
    : undefined;
}

export function DailyActivitiesTeamPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();
  const holderFlags = useSessionRequestHolderFlags();
  const canGenerate = useCan(CATALOG_PERMISSION.timesheetsGenerate);
  const canWriteTimesheets = useCan(CATALOG_PERMISSION.timesheetsWrite);

  const teamView = parseTeamView(searchParams.get("tsView"));
  const today = todayBusinessDateInTimeZone(session?.timezone ?? "UTC");
  const defaultWeek = weekRange(today);
  const from =
    searchParams.get("from") && DATE_FILTER_PATTERN.test(searchParams.get("from")!)
      ? searchParams.get("from")!
      : defaultWeek.start;
  const to =
    searchParams.get("to") && DATE_FILTER_PATTERN.test(searchParams.get("to")!)
      ? searchParams.get("to")!
      : defaultWeek.end;

  const canReview =
    holderFlags.isProjectManager ||
    hasAnyRole(assignments, roles, ROUTE_ACCESS.timesheetsReview);
  const canMonitor = hasAnyRole(assignments, roles, ROUTE_ACCESS.timesheetsMonitoring);
  const canRunChecks = hasAnyRole(assignments, roles, [
    "ASS_PMO",
    "ASS_ADMIN",
    "GERANT",
    "SYS_ADMIN",
  ]);

  const navItems = useMemo((): SidenavItem<TeamView>[] => {
    const items: Array<SidenavItem<TeamView> & { show: boolean }> = [
      {
        id: "review",
        label: t("timesheets.team.viewReview"),
        description: t("timesheets.team.reviewHint"),
        icon: ClipboardCheck,
        show: canReview,
      },
      {
        id: "monitoring",
        label: t("timesheets.team.viewMonitoring"),
        description: t("timesheets.team.monitoringHint"),
        icon: Activity,
        show: canMonitor,
      },
    ];
    return items.filter((item) => item.show).map(({ show: _show, ...item }) => item);
  }, [canMonitor, canReview]);

  const activeView = navItems.some((item) => item.id === teamView)
    ? teamView
    : (navItems[0]?.id ?? "review");

  const userFilter = searchParams.get("userId") ?? "";
  const projectFilter = searchParams.get("projectId") ?? "";
  const status = parseStatus(searchParams.get("tsStatus"));
  const tsPage = Number.parseInt(searchParams.get("tsPage") ?? "1", 10);
  const tsLimit = Number.parseInt(searchParams.get("tsLimit") ?? "20", 10);
  const page = Number.isFinite(tsPage) && tsPage > 0 ? tsPage : 1;
  const pageSize = Number.isFinite(tsLimit) && tsLimit > 0 ? Math.min(tsLimit, 100) : 20;

  const list = useDailyActivityList(
    {
      page,
      limit: pageSize,
      order: "DESC",
      from,
      to,
      status,
      projectId: projectFilter || undefined,
      userId: userFilter || undefined,
    },
    activeView === "review",
  );
  const items = list.data?.error ? [] : (list.data?.data?.items ?? []);
  const listMeta = list.data?.error ? null : list.data?.data?.meta;
  const projects = list.data?.error ? [] : (list.data?.data?.projects ?? []);
  const collaborators = list.data?.error ? [] : (list.data?.data?.collaborators ?? []);

  const checksQuery = useTimesheetDailyCheckList(
    { from, to, userId: userFilter || undefined },
    activeView === "monitoring",
  );
  const checks = checksQuery.data?.error ? [] : (checksQuery.data?.data ?? []);

  const [clientProjectId, setClientProjectId] = useState("");
  const [clientMonth, setClientMonth] = useState(today.slice(0, 7));
  const [generateMonth, setGenerateMonth] = useState(today.slice(0, 7));
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const myStaffingProjects = projects.filter(
    (project) => isStaffingProject(project) && project.pmUserId === session?.userId,
  );

  const validateLine = useDailyActivityValidate();
  const rejectLine = useDailyActivityReject();
  const validateWeek = useDailyActivityValidateWeek();
  const clientValidate = useDailyActivityClientValidate();
  const generate = useMonthlyTimesheetsGenerate();
  const runChecks = useTimesheetDailyChecksRun();

  const projectOptions: Option[] = [
    { value: "", label: t("timesheets.projectAll") },
    ...projects.map((project) => ({ value: project.id, label: project.name })),
  ];
  const collaboratorOptions: Option[] = [
    { value: "", label: t("timesheets.userAll") },
    ...collaborators.map((person) => ({
      value: person.id,
      label: person.fullName ?? person.id,
    })),
  ];

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`);
  }

  async function runValidate(id: string) {
    const toastId = toast.loading(t("timesheets.validateLine"));
    const res = await validateLine.mutateAsync(id);
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(t("timesheets.validated"), { id: toastId });
  }

  async function runReject() {
    if (!rejectId) return;
    const toastId = toast.loading(t("timesheets.reject"));
    const res = await rejectLine.mutateAsync({ id: rejectId, body: { reason: rejectReason } });
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(t("timesheets.rejected"), { id: toastId });
    setRejectId(null);
    setRejectReason("");
  }

  async function runValidateWeekForUser(targetUserId: string) {
    const toastId = toast.loading(t("timesheets.validateWeek"));
    const res = await validateWeek.mutateAsync({
      userId: targetUserId,
      weekStart: weekStart(from),
    });
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(
      t("timesheets.validateWeekDone").replace("{count}", String(res.data?.validatedCount ?? 0)),
      { id: toastId },
    );
  }

  async function runClientValidate() {
    if (!clientProjectId) return;
    const toastId = toast.loading(t("timesheets.clientValidate"));
    const res = await clientValidate.mutateAsync({ projectId: clientProjectId, month: clientMonth });
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(
      t("timesheets.clientValidateDone").replace("{count}", String(res.data?.validatedCount ?? 0)),
      { id: toastId },
    );
  }

  async function runGenerate() {
    const toastId = toast.loading(t("timesheets.monthly.generate"));
    const res = await generate.mutateAsync({ month: generateMonth });
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(
      t("timesheets.monthly.generated")
        .replace("{count}", String(res.data?.generatedCount ?? 0))
        .replace("{missing}", String(res.data?.missingDayCount ?? 0)),
      { id: toastId },
    );
  }

  async function runDailyChecks() {
    const toastId = toast.loading(t("timesheets.runDailyChecks"));
    const res = await runChecks.mutateAsync({});
    if (res.error) {
      applyApiMutationError({ res, toastId, fallbackMessage: t("errors.timesheets.save") });
      return;
    }
    toast.success(
      t("timesheets.runDailyChecksDone").replace("{count}", String(res.data?.createdCount ?? 0)),
      { id: toastId },
    );
  }

  const entryColumns = useMemo<TableColumn<DailyActivityDto>[]>(
    () => [
      {
        key: "userId",
        label: t("timesheets.col.collaborator"),
        priority: "high",
        render: (_v, row) =>
          row.userFullName ? (
            <UserChip user={{ fullName: row.userFullName }} />
          ) : (
            <span className="text-muted-foreground">{t("timesheets.unset")}</span>
          ),
      },
      {
        key: "workDate",
        label: t("timesheets.col.date"),
        render: (_v, row) => formatShortDate(row.workDate),
      },
      {
        key: "projectId",
        label: t("timesheets.col.project"),
        render: (_v, row) => row.projectName ?? t("timesheets.projectUnset"),
      },
      {
        key: "taskTitle",
        label: t("timesheets.col.task"),
        render: (_v, row) => row.taskTitle ?? t("timesheets.taskUnset"),
      },
      {
        key: "startTime",
        label: t("timesheets.daily.slot"),
        render: (_v, row) => `${row.startTime} – ${row.endTime}`,
      },
      {
        key: "hours",
        label: t("timesheets.col.hours"),
        render: (_v, row) => `${row.hours} h`,
      },
      {
        key: "status",
        label: t("timesheets.col.status"),
        filter: {
          values: DAILY_ACTIVITY_STATUSES.map((value) => ({
            value,
            label: dailyActivityStatusLabel(value),
          })),
        },
        render: (_v, row) => (
          <DomainStatusBadge code={row.status === "REJECTED" ? "TIMESHEET_REJECTED" : row.status} />
        ),
      },
      {
        key: "actions",
        label: t("timesheets.col.actions"),
        render: (_v, row) => {
          const canAct = canReviewDailyActivity(
            row,
            session?.userId ?? "",
            canWriteTimesheets,
          );
          return (
            <div className="flex flex-wrap gap-1">
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={t("timesheets.daily.viewDetail")}
                onClick={() =>
                  router.push(`/time/team/timesheets/${row.userId}/${row.workDate}`)
                }
              >
                <Eye size={16} className="text-muted-foreground" aria-hidden />
              </Button>
              {canAct ? (
                <>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={t("timesheets.validateLine")}
                    onClick={() => runValidate(row.id)}
                  >
                    <Check size={16} className="text-muted-foreground" aria-hidden />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-label={t("timesheets.reject")}
                    onClick={() => {
                      setRejectId(row.id);
                      setRejectReason("");
                    }}
                  >
                    <X size={16} className="text-destructive" aria-hidden />
                  </Button>
                </>
              ) : null}
            </div>
          );
        },
      },
    ],
    [canWriteTimesheets, router, session?.userId],
  );

  const checkColumns: TableColumn<TimesheetDailyCheckDto>[] = [
    {
      key: "userId",
      label: t("timesheets.col.collaborator"),
      render: (_v, row) =>
        row.userFullName ? (
          <UserChip user={{ fullName: row.userFullName }} />
        ) : (
          <span className="text-muted-foreground">{t("timesheets.unset")}</span>
        ),
    },
    {
      key: "workDate",
      label: t("timesheets.col.date"),
      render: (_v, row) => formatShortDate(row.workDate),
    },
    {
      key: "statusAtControl",
      label: t("timesheets.col.status"),
      render: (_v, row) => (
        <DomainStatusBadge code={toDailyCheckDomainStatus(row.statusAtControl)} />
      ),
    },
    {
      key: "capacityHours",
      label: t("timesheets.col.capacity"),
      render: (_v, row) => `${row.capacityHours} h`,
    },
    {
      key: "hoursAtControl",
      label: t("timesheets.col.hoursAtControl"),
      render: (_v, row) => `${row.hoursAtControl} h`,
    },
    {
      key: "checkedAt",
      label: t("timesheets.col.checkedAt"),
      render: (_v, row) => formatBusinessDateTime(row.checkedAt, session?.timezone ?? "UTC"),
    },
  ];

  if (!navItems.length) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {t("timesheets.team.loadError")}
      </p>
    );
  }

  return (
    <SidenavLayout
      title={t("timesheets.team.navTitle")}
      items={navItems}
      activeId={activeView}
      onActiveChange={(id) => patchParams({ tsView: id })}
      minHeight="520px"
    >
      <div className="flex flex-col gap-3">
        {canGenerate ? (
          <div className="flex flex-wrap items-end gap-2 rounded-xl border border-border bg-muted/30 p-4">
            <div className="space-y-1.5">
              <Label htmlFor="generate-month">{t("timesheets.monthly.month")}</Label>
              <Input
                id="generate-month"
                value={generateMonth}
                onChange={(event) => setGenerateMonth(event.target.value)}
                placeholder="2027-02"
              />
            </div>
            <Button type="button" disabled={generate.isPending} onClick={runGenerate}>
              {t("timesheets.monthly.generate")}
            </Button>
          </div>
        ) : null}

        {activeView === "review" && myStaffingProjects.length > 0 ? (
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-sm text-muted-foreground">{t("timesheets.team.reviewHint")}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t("timesheets.form.project")}</Label>
                <Combobox
                  options={myStaffingProjects.map((project) => ({
                    value: project.id,
                    label: project.name,
                  }))}
                  value={clientProjectId}
                  onChange={setClientProjectId}
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t("timesheets.clientMonth")}</Label>
                <Input
                  value={clientMonth}
                  onChange={(event) => setClientMonth(event.target.value)}
                  placeholder="2026-03"
                />
              </div>
            </div>
            <Button
              type="button"
              disabled={!clientProjectId || clientValidate.isPending}
              onClick={runClientValidate}
            >
              <Check size={16} aria-hidden />
              {t("timesheets.clientValidate")}
            </Button>
          </div>
        ) : null}

        {rejectId ? (
          <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
            <Label htmlFor="reject-reason">{t("timesheets.rejectHint")}</Label>
            <Input
              id="reject-reason"
              value={rejectReason}
              onChange={(event) => setRejectReason(event.target.value)}
            />
            <div className="flex flex-row gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setRejectId(null)}>
                {t("timesheets.form.cancel")}
              </Button>
              <Button type="button" className="flex-1" disabled={!rejectReason.trim()} onClick={runReject}>
                {t("timesheets.reject")}
              </Button>
            </div>
          </div>
        ) : null}

        {activeView === "monitoring" ? (
          checksQuery.data?.error ? (
            <p className="text-sm text-destructive" role="alert">
              {getApiErrorMessage(checksQuery.data, t("timesheets.checks.loadError"))}
            </p>
          ) : (
            <ResponsiveTable
              columns={checkColumns}
              data={checks}
              keyField="id"
              isLoading={checksQuery.isPending}
              showSearch={false}
              headerActions={
                canRunChecks ? (
                  <Button type="button" disabled={runChecks.isPending} onClick={runDailyChecks}>
                    <Play size={16} aria-hidden />
                    {t("timesheets.runDailyChecks")}
                  </Button>
                ) : null
              }
            />
          )
        ) : (
          <>
            {list.data?.error ? (
              <p className="text-sm text-destructive" role="alert">
                {getApiErrorMessage(list.data, t("timesheets.team.loadError"))}
              </p>
            ) : null}
            <ResponsiveTable
              columns={entryColumns}
              data={items}
              keyField="id"
              isLoading={list.isPending}
              showSearch={false}
              showResultCount={false}
              filterExtras={
                <div className="flex flex-wrap items-end gap-3">
                  <div className="flex w-44 flex-col gap-1">
                    <Label className="text-xs font-medium text-muted-foreground">
                      {t("timesheets.projectFilter")}
                    </Label>
                    <Combobox
                      options={projectOptions}
                      value={projectFilter}
                      placeholder={t("timesheets.projectAll")}
                      className="h-8 w-full"
                      onChange={(value) => patchParams({ projectId: value || null, tsPage: "1" })}
                    />
                  </div>
                  <div className="flex w-52 flex-col gap-1">
                    <Label className="text-xs font-medium text-muted-foreground">
                      {t("timesheets.userFilter")}
                    </Label>
                    <Combobox
                      options={collaboratorOptions}
                      value={userFilter}
                      placeholder={t("timesheets.userAll")}
                      className="h-8 w-full"
                      onChange={(value) => patchParams({ userId: value || null, tsPage: "1" })}
                    />
                  </div>
                </div>
              }
              initialSelectedFilters={status ? { status } : {}}
              pagination={{
                totalItems: listMeta?.total ?? 0,
                currentPage: page,
                pageSize,
                order: "DESC",
                onPageChange: (nextPage) => patchParams({ tsPage: String(nextPage) }),
                onPageSizeChange: (size) => patchParams({ tsLimit: String(size), tsPage: "1" }),
                onFilterChange: (next) => {
                  patchParams({ tsStatus: next.status || null, tsPage: "1" });
                },
              }}
              headerActions={
                userFilter && canWriteTimesheets ? (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={validateWeek.isPending}
                    onClick={() => runValidateWeekForUser(userFilter)}
                  >
                    <Check size={16} aria-hidden />
                    {t("timesheets.validateWeek")}
                  </Button>
                ) : null
              }
            />
          </>
        )}
      </div>
    </SidenavLayout>
  );
}
