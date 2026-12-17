"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Activity, Check, ClipboardCheck, Eye, Play } from "lucide-react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { DrawerTimesheetDetail } from "@/components/features/time/timesheets/DrawerTimesheetDetail";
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
import { useProjectList } from "@/hooks/useProjects";
import {
  useTimesheetClientValidate,
  useTimesheetDailyCheckList,
  useTimesheetDailyChecksRun,
  useTimesheetList,
  useTimesheetValidateWeek,
} from "@/hooks/useTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { hasAnyRole } from "@/lib/rbac/access";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import {
  formatBusinessDateTime,
  todayBusinessDateInTimeZone,
  weekRange,
  weekStart,
} from "@/lib/time";
import { timesheetTaskLineLabel } from "@/lib/timesheets/format-timesheet-tasks";
import { isStaffingProject } from "@/lib/timesheets/timesheet-row-actions";
import { toDailyCheckDomainStatus, toTimesheetDomainStatus } from "@/lib/timesheets/status";
import { timesheetStatusLabel } from "@/lib/timesheets/timesheet-status-label";
import { timesheetTaskStatusLabel } from "@/lib/timesheets/timesheet-task-status-label";
import { formatShortDate } from "@/lib/utils";
import {
  useSessionLedUserIds,
  useSessionRoleAssignments,
  useSessionRoles,
  useSessionUser,
} from "@/store/sessionUserStore";
import {
  TIMESHEET_STATUSES,
  TIMESHEET_TASK_STATUSES,
  type TimesheetDailyCheckDto,
  type TimesheetDto,
  type TimesheetStatusDto,
  type TimesheetTaskStatusDto,
} from "@/types/dto/timesheets/timesheets.dto";

function TimesheetTasksList({ tasks }: { tasks: TimesheetDto["tasks"] }) {
  if (tasks.length === 0) {
    return (
      <span className="text-xs text-muted-foreground">{t("timesheets.tasksEmpty")}</span>
    );
  }
  return (
    <div className="flex min-w-0 max-w-xs flex-col gap-0.5">
      {tasks.map((line) => (
        <span
          key={line.id}
          className="truncate text-[11px] leading-snug text-muted-foreground"
        >
          {timesheetTaskLineLabel(line)}
        </span>
      ))}
    </div>
  );
}

type TeamView = "review" | "monitoring";

const DATE_FILTER_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function parseTeamView(value: string | null): TeamView {
  if (value === "client") return "review";
  if (value === "monitoring") return "monitoring";
  return "review";
}

function parseStatus(value: string | null): TimesheetStatusDto | undefined {
  const normalized = value?.toUpperCase();
  return TIMESHEET_STATUSES.includes(normalized as TimesheetStatusDto)
    ? (normalized as TimesheetStatusDto)
    : undefined;
}

function parseTaskStatus(value: string | null): TimesheetTaskStatusDto | undefined {
  const normalized = value?.toUpperCase();
  return TIMESHEET_TASK_STATUSES.includes(normalized as TimesheetTaskStatusDto)
    ? (normalized as TimesheetTaskStatusDto)
    : undefined;
}

export function TimesheetsTeamPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const roles = useSessionRoles();
  const assignments = useSessionRoleAssignments();
  const ledUserIds = useSessionLedUserIds();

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

  const canReview = hasAnyRole(assignments, roles, ROUTE_ACCESS.timesheetsReview);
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
  const taskStatus = parseTaskStatus(searchParams.get("taskStatus"));
  const status = parseStatus(searchParams.get("tsStatus"));

  const list = useTimesheetList(
    {
      from,
      to,
      status,
      taskStatus,
      projectId: projectFilter || undefined,
      userId: userFilter || undefined,
    },
    activeView === "review",
  );
  const items = list.data?.error ? [] : (list.data?.data?.items ?? []);

  const checksQuery = useTimesheetDailyCheckList(
    { from, to, userId: userFilter || undefined },
    activeView === "monitoring",
  );
  const checks = checksQuery.data?.error ? [] : (checksQuery.data?.data ?? []);

  const projectsQuery = useProjectList({ limit: 100, orderBy: "name", order: "ASC" });
  const projects = projectsQuery.data?.error ? [] : (projectsQuery.data?.data?.items ?? []);
  const projectById = useMemo(
    () => new Map(projects.map((p) => [p.id, p])),
    [projects],
  );

  const [detailId, setDetailId] = useState<string | null>(null);
  const [clientProjectId, setClientProjectId] = useState("");
  const [clientMonth, setClientMonth] = useState(today.slice(0, 7));
  const myStaffingProjects = projects.filter(
    (p) => isStaffingProject(p) && p.pmUserId === session?.userId,
  );

  const validateWeek = useTimesheetValidateWeek();
  const clientValidate = useTimesheetClientValidate();
  const runChecks = useTimesheetDailyChecksRun();

  const userOptions: Option[] = useMemo(() => {
    const options: Option[] = [{ value: "", label: t("timesheets.userAll") }];
    for (const id of ledUserIds) {
      options.push({ value: id, label: id });
    }
    return options;
  }, [ledUserIds]);

  const projectOptions: Option[] = [
    { value: "", label: t("timesheets.projectAll") },
    ...projects.map((p) => ({ value: p.id, label: p.name })),
  ];

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`);
  }

  async function runValidateWeekForUser(targetUserId: string) {
    const toastId = toast.loading(t("timesheets.validateWeek"));
    const res = await validateWeek.mutateAsync({
      userId: targetUserId,
      weekStart: weekStart(from),
    });
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    const count = res.data?.validatedCount ?? 0;
    toast.success(t("timesheets.validateWeekDone").replace("{count}", String(count)), {
      id: toastId,
    });
  }

  async function runClientValidate() {
    if (!clientProjectId) return;
    const toastId = toast.loading(t("timesheets.clientValidate"));
    const res = await clientValidate.mutateAsync({
      projectId: clientProjectId,
      month: clientMonth,
    });
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    const count = res.data?.validatedCount ?? 0;
    toast.success(t("timesheets.clientValidateDone").replace("{count}", String(count)), {
      id: toastId,
    });
  }

  async function runDailyChecks() {
    const toastId = toast.loading(t("timesheets.runDailyChecks"));
    const res = await runChecks.mutateAsync({});
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    const count = res.data?.createdCount ?? 0;
    toast.success(t("timesheets.runDailyChecksDone").replace("{count}", String(count)), {
      id: toastId,
    });
  }

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (status) next.status = status;
    if (taskStatus) next.taskStatus = taskStatus;
    return next;
  }, [status, taskStatus]);

  const entryColumns = useMemo<TableColumn<TimesheetDto>[]>(
    () => [
    {
      key: "userId",
      label: t("timesheets.col.collaborator"),
      priority: "high",
      render: (_v, row) => <UserChip userId={row.userId} />,
    },
    {
      key: "workDate",
      label: t("timesheets.col.date"),
      render: (_v, row) => formatShortDate(row.workDate),
    },
    {
      key: "projectId",
      label: t("timesheets.col.project"),
      render: (_v, row) =>
        projectById.get(row.projectId)?.name ?? row.projectId,
    },
    {
      key: "tasks",
      label: t("timesheets.col.task"),
      filterKey: "taskStatus",
      filter: {
        values: TIMESHEET_TASK_STATUSES.map((value) => ({
          value,
          label: timesheetTaskStatusLabel(value),
        })),
      },
      render: (_v, row) => <TimesheetTasksList tasks={row.tasks} />,
    },
    {
      key: "status",
      label: t("timesheets.col.status"),
      filter: {
        values: TIMESHEET_STATUSES.map((value) => ({
          value,
          label: timesheetStatusLabel(value),
        })),
      },
      render: (_v, row) => {
        const project = projectById.get(row.projectId);
        const staffing = isStaffingProject(project);
        return (
          <div className="flex min-w-0 flex-col items-start gap-1">
            <DomainStatusBadge code={toTimesheetDomainStatus(row.status)} />
            {staffing ? (
              <span className="truncate text-xs text-muted-foreground">
                {t("timesheets.col.clientValidated")}
                {" : "}
                {row.clientValidatedAt
                  ? t("timesheets.clientYes")
                  : t("timesheets.clientNo")}
              </span>
            ) : null}
          </div>
        );
      },
    },
    {
      key: "actions",
      label: t("timesheets.col.actions"),
      render: (_v, row) => (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          aria-label={t("timesheets.detail.title")}
          onClick={() => setDetailId(row.id)}
        >
          <Eye size={16} className="text-muted-foreground" aria-hidden />
        </Button>
      ),
    },
  ],
    [projectById, setDetailId],
  );

  const checkColumns: TableColumn<TimesheetDailyCheckDto>[] = [
    {
      key: "userId",
      label: t("timesheets.col.collaborator"),
      render: (_v, row) => <UserChip userId={row.userId} />,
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
      render: (_v, row) =>
        formatBusinessDateTime(row.checkedAt, session?.timezone ?? "UTC"),
    },
  ];

  const detailEntry = items.find((row) => row.id === detailId) ?? null;

  const reviewFilterBar = (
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
          onChange={(value) => patchParams({ projectId: value || null })}
        />
      </div>
      {ledUserIds.length > 0 ? (
        <div className="flex w-44 flex-col gap-1">
          <Label className="text-xs font-medium text-muted-foreground">
            {t("timesheets.userFilter")}
          </Label>
          <Combobox
            options={userOptions}
            value={userFilter}
            placeholder={t("timesheets.userAll")}
            className="h-8 w-full"
            onChange={(value) => patchParams({ userId: value || null })}
          />
        </div>
      ) : null}
    </div>
  );

  const monitoringFilterBar =
    ledUserIds.length > 0 ? (
      <div className="flex w-44 flex-col gap-1">
        <Label className="text-xs font-medium text-muted-foreground">
          {t("timesheets.userFilter")}
        </Label>
        <Combobox
          options={userOptions}
          value={userFilter}
          placeholder={t("timesheets.userAll")}
          className="h-8 w-full"
          onChange={(value) => patchParams({ userId: value || null })}
        />
      </div>
    ) : null;

  if (!navItems.length) {
    return (
      <p className="text-sm text-muted-foreground" role="status">
        {t("timesheets.team.loadError")}
      </p>
    );
  }

  return (
  <>
    <SidenavLayout
      title={t("timesheets.team.navTitle")}
      items={navItems}
      activeId={activeView}
      onActiveChange={(id) => patchParams({ tsView: id })}
      minHeight="520px"
    >
      <div className="flex flex-col gap-3">
      {activeView === "review" && myStaffingProjects.length > 0 ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-muted/30 p-4">
          <p className="text-sm text-muted-foreground">{t("timesheets.team.reviewHint")}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>{t("timesheets.form.project")}</Label>
              <Combobox
                options={myStaffingProjects.map((p) => ({ value: p.id, label: p.name }))}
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
            filterExtras={monitoringFilterBar}
            headerActions={
              canRunChecks ? (
                <Button
                  type="button"
                  disabled={runChecks.isPending}
                  onClick={runDailyChecks}
                >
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
            filterExtras={reviewFilterBar}
            initialSelectedFilters={columnFilterSelection}
            pagination={{
              totalItems: items.length,
              currentPage: 1,
              pageSize: Math.max(items.length, 1),
              hidePagination: true,
              onPageChange: () => {},
              onPageSizeChange: () => {},
              onFilterChange: (next) => {
                patchParams({
                  tsStatus: next.status || null,
                  taskStatus: next.taskStatus || null,
                });
              },
            }}
            headerActions={
              userFilter ? (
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

    <DrawerTimesheetDetail
      open={Boolean(detailId)}
      onOpenChange={(open) => {
        if (!open) setDetailId(null);
      }}
      entryId={detailId}
      projectName={
        detailEntry ? projectById.get(detailEntry.projectId)?.name : undefined
      }
    />
  </>
  );
}