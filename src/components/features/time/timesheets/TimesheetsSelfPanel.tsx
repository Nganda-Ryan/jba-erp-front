"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Eye, Pencil, Send, SquarePen, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { DrawerTimesheetDetail } from "@/components/features/time/timesheets/DrawerTimesheetDetail";
import { DrawerTimesheetForm } from "@/components/features/time/timesheets/DrawerTimesheetForm";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import {
  useMyTimesheetList,
  useTimesheetDelete,
  useTimesheetSubmitPeriod,
} from "@/hooks/useTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCan } from "@/hooks/useCan";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { todayBusinessDateInTimeZone, weekRange } from "@/lib/time";
import { toTimesheetDomainStatus } from "@/lib/timesheets/status";
import { timesheetStatusLabel } from "@/lib/timesheets/timesheet-status-label";
import { formatTimesheetTasksSummary } from "@/lib/timesheets/format-timesheet-tasks";
import { canEditOwnTimesheetEntry } from "@/lib/timesheets/timesheet-row-actions";
import { timesheetTaskStatusLabel } from "@/lib/timesheets/timesheet-task-status-label";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";
import {
  TIMESHEET_STATUSES,
  TIMESHEET_TASK_STATUSES,
  type TimesheetDto,
  type TimesheetStatusDto,
  type TimesheetTaskStatusDto,
} from "@/types/dto/timesheets/timesheets.dto";

const DATE_FILTER_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_PAGE_SIZE = 20;

function parsePositiveInteger(
  value: string | null,
  fallback: number,
  maximum = Number.MAX_SAFE_INTEGER,
): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0
    ? Math.min(parsed, maximum)
    : fallback;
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

function parseDateFilter(value: string | null, fallback: string): string {
  return value && DATE_FILTER_PATTERN.test(value) ? value : fallback;
}

export function TimesheetsSelfPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();

  const canWrite = useCan(CATALOG_PERMISSION.timesheetsWrite);

  const today = todayBusinessDateInTimeZone(session?.timezone ?? "UTC");
  const defaultWeek = weekRange(today);
  const from = parseDateFilter(searchParams.get("from"), defaultWeek.start);
  const to = parseDateFilter(searchParams.get("to"), defaultWeek.end);
  const status = parseStatus(searchParams.get("tsStatus"));
  const taskStatus = parseTaskStatus(searchParams.get("taskStatus"));
  const projectFilter = searchParams.get("projectId") ?? "";
  const page = parsePositiveInteger(searchParams.get("tsPage"), 1);
  const pageSize = parsePositiveInteger(
    searchParams.get("tsLimit"),
    DEFAULT_PAGE_SIZE,
    100,
  );

  const listQuery = useMemo(
    () => ({
      page,
      limit: pageSize,
      order: "DESC" as const,
      from,
      to,
      status,
      taskStatus,
      projectId: projectFilter || undefined,
    }),
    [from, page, pageSize, projectFilter, status, taskStatus, to],
  );

  const list = useMyTimesheetList(listQuery, Boolean(session?.userId));
  const meta = list.data?.error ? null : list.data?.data?.meta;
  const items = list.data?.error ? [] : (list.data?.data?.items ?? []);
  const projects = list.data?.error ? [] : (list.data?.data?.projects ?? []);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TimesheetDto | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TimesheetDto | null>(null);

  const deleteMutation = useTimesheetDelete();
  const submitPeriod = useTimesheetSubmitPeriod();

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "timesheets");
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  const projectOptions: Option[] = [
    { value: "", label: t("timesheets.projectAll") },
    ...projects.map((p) => ({ value: p.id, label: p.name })),
  ];

  const userId = session?.userId ?? "";

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (status) next.status = status;
    if (taskStatus) next.taskStatus = taskStatus;
    return next;
  }, [status, taskStatus]);
  const draftCount = items.filter((row) => row.status === "DRAFT").length;

  async function runSubmitWeek() {
    const toastId = toast.loading(t("timesheets.submitWeek"));
    const res = await submitPeriod.mutateAsync({ from, to });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("errors.timesheets.save")), { id: toastId });
      return;
    }
    const count = res.data?.submittedCount ?? 0;
    toast.success(t("timesheets.submitWeekDone").replace("{count}", String(count)), {
      id: toastId,
    });
  }

  async function runDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("timesheets.delete"));
    const res = await deleteMutation.mutateAsync(deleteTarget.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    toast.success(t("timesheets.deleted"), { id: toastId });
    setDeleteTarget(null);
  }

  function openEdit(entry: TimesheetDto) {
    setEditing(entry);
    setFormOpen(true);
  }

  const columns = useMemo<TableColumn<TimesheetDto>[]>(
    () => [
      {
        key: "workDate",
        label: t("timesheets.col.date"),
        priority: "high",
        render: (_v, row) =>
          formatShortDate(row.workDate, t("timesheets.taskUnset")),
      },
      {
        key: "projectId",
        label: t("timesheets.col.project"),
        priority: "high",
        render: (_v, row) =>
          row.projectName ?? t("timesheets.projectUnset"),
      },
      {
        key: "tasks",
        label: t("timesheets.col.task"),
        render: (_v, row) => formatTimesheetTasksSummary(row.tasks),
      },
      {
        key: "taskStatus",
        label: t("timesheets.taskStatusFilter"),
        filterKey: "taskStatus",
        filter: {
          values: TIMESHEET_TASK_STATUSES.map((value) => ({
            value,
            label: timesheetTaskStatusLabel(value),
          })),
        },
        render: (_v, row) => {
          if (row.tasks.length === 0) return t("timesheets.taskUnset");
          const labels = [
            ...new Set(
              row.tasks.map((line) => timesheetTaskStatusLabel(line.status)),
            ),
          ];
          return labels.join(", ");
        },
      },
      {
        key: "totalHours",
        label: t("timesheets.col.totalHours"),
        render: (_v, row) => `${row.totalHours} h`,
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
        render: (_v, row) => (
          <DomainStatusBadge code={toTimesheetDomainStatus(row.status)} />
        ),
      },
      {
        key: "actions",
        label: t("timesheets.col.actions"),
        render: (_v, row) => (
          <div className="flex flex-wrap gap-1">
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={t("timesheets.detail.title")}
              onClick={() => setDetailId(row.id)}
            >
              <Eye size={16} className="text-muted-foreground" aria-hidden />
            </Button>
            {canEditOwnTimesheetEntry(row, userId) ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={t("timesheets.edit")}
                onClick={() => openEdit(row)}
              >
                <Pencil size={16} className="text-muted-foreground" aria-hidden />
              </Button>
            ) : null}
            {canEditOwnTimesheetEntry(row, userId) ? (
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={t("timesheets.delete")}
                onClick={() => setDeleteTarget(row)}
              >
                <Trash2 size={16} className="text-destructive" aria-hidden />
              </Button>
            ) : null}
          </div>
        ),
      },
    ],
    [userId],
  );

  const detailEntry = items.find((row) => row.id === detailId) ?? null;

  const filterBar = (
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
          onChange={(value) =>
            patchParams({ projectId: value || null, tsPage: "1" })
          }
        />
      </div>
      <div className="flex w-64 min-w-0 flex-col gap-1">
        <Label
          htmlFor="timesheets-self-period"
          className="text-xs font-medium text-muted-foreground"
        >
          {t("timesheets.periodFilter")}
        </Label>
        <DateRangePicker
          id="timesheets-self-period"
          from={from}
          to={to}
          className="h-8"
          placeholder={t("timesheets.periodPlaceholder")}
          clearAriaLabel={t("timesheets.periodClear")}
          onChange={(range) =>
            patchParams({
              from: range.from || null,
              to: range.to || null,
              tsPage: "1",
            })
          }
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col gap-3">
      {!canWrite ? (
        <p className="text-sm text-muted-foreground" role="status">
          {t("timesheets.self.noWrite")}
        </p>
      ) : null}

      {list.data?.error ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(list.data, t("timesheets.self.loadError"))}
        </p>
      ) : null}

      <ResponsiveTable
        columns={columns}
        data={items}
        keyField="id"
        isLoading={list.isPending}
        showSearch={false}
        showResultCount={false}
        filterExtras={filterBar}
        initialSelectedFilters={columnFilterSelection}
        pagination={{
          totalItems: meta?.total ?? 0,
          currentPage: page,
          pageSize,
          order: "DESC",
          onPageChange: (nextPage) =>
            patchParams({ tsPage: String(nextPage) }),
          onPageSizeChange: (size) =>
            patchParams({ tsLimit: String(size), tsPage: "1" }),
          onFilterChange: (next) => {
            patchParams({
              tsStatus: next.status || null,
              taskStatus: next.taskStatus || null,
              tsPage: "1",
            });
          },
        }}
        headerActions={
          canWrite ? (
            <>
              {draftCount > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={submitPeriod.isPending}
                  onClick={runSubmitWeek}
                >
                  <Send size={16} aria-hidden />
                  {t("timesheets.submitWeek")}
                </Button>
              ) : null}
              <Button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                <SquarePen size={16} aria-hidden />
                {t("timesheets.fill")}
              </Button>
            </>
          ) : null
        }
      />

      <DrawerTimesheetForm
        open={formOpen}
        onOpenChange={setFormOpen}
        editing={editing}
        defaultWorkDate={from}
      />

      <DrawerTimesheetDetail
        open={Boolean(detailId)}
        onOpenChange={(open) => { if (!open) setDetailId(null); }}
        entryId={detailId}
        projectName={detailEntry?.projectName ?? undefined}
        onEdit={(id) => {
          const row = items.find((item) => item.id === id) ?? detailEntry;
          if (row) openEdit(row);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => { if (!open) setDeleteTarget(null); }}
        title={t("timesheets.deleteTitle")}
        confirmLabel={t("timesheets.delete")}
        confirmVariant="destructive"
        onConfirm={runDelete}
      />
    </div>
  );
}