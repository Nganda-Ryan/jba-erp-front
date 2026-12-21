"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Eye, SquarePen } from "lucide-react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useMyDailyTimesheetList } from "@/hooks/useDailyTimesheets";
import { useCan } from "@/hooks/useCan";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { todayBusinessDateInTimeZone, weekRange } from "@/lib/time";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";
import type { DailyTimesheetDto } from "@/types/dto/timesheets/daily-timesheets.dto";

const DATE_FILTER_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DEFAULT_PAGE_SIZE = 20;

function parsePositiveInteger(value: string | null, fallback: number, maximum = 100): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, maximum) : fallback;
}

function parseDateFilter(value: string | null, fallback: string): string {
  return value && DATE_FILTER_PATTERN.test(value) ? value : fallback;
}

function dayStatus(row: DailyTimesheetDto): "SUBMITTED" | "VALIDATED" | "REJECTED" {
  if (row.activities.some((activity) => activity.status === "REJECTED")) return "REJECTED";
  if (row.activities.length > 0 && row.activities.every((activity) => activity.status === "VALIDATED")) {
    return "VALIDATED";
  }
  return "SUBMITTED";
}

export function DailyActivitiesSelfPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const canWrite = useCan(CATALOG_PERMISSION.timesheetsWrite);

  const today = todayBusinessDateInTimeZone(session?.timezone ?? "UTC");
  const defaultWeek = weekRange(today);
  const from = parseDateFilter(searchParams.get("from"), defaultWeek.start);
  const to = parseDateFilter(searchParams.get("to"), defaultWeek.end);
  const page = parsePositiveInteger(searchParams.get("tsPage"), 1);
  const pageSize = parsePositiveInteger(searchParams.get("tsLimit"), DEFAULT_PAGE_SIZE);

  const listQuery = useMemo(
    () => ({ page, limit: pageSize, order: "DESC" as const, from, to }),
    [from, page, pageSize, to],
  );
  const list = useMyDailyTimesheetList(listQuery, Boolean(session?.userId));
  const meta = list.data?.error ? null : list.data?.data?.meta;
  const items = list.data?.error ? [] : (list.data?.data?.items ?? []);

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "activities");
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function openDay(workDate: string) {
    router.push(`/time/me/activities/${workDate}`);
  }

  const columns = useMemo<TableColumn<DailyTimesheetDto>[]>(
    () => [
      {
        key: "workDate",
        label: t("timesheets.col.date"),
        priority: "high",
        render: (_v, row) => formatShortDate(row.workDate, t("timesheets.unset")),
      },
      {
        key: "activities",
        label: t("timesheets.col.activities"),
        render: (_v, row) =>
          row.activities
            .map((activity) => activity.taskTitle ?? t("timesheets.taskUnset"))
            .join(", ") || t("timesheets.tasksEmpty"),
      },
      {
        key: "totalHours",
        label: t("timesheets.col.totalHours"),
        render: (_v, row) => `${row.totalHours} h`,
      },
      {
        key: "status",
        label: t("timesheets.col.status"),
        render: (_v, row) => {
          const status = dayStatus(row);
          return (
            <DomainStatusBadge
              code={status === "REJECTED" ? "TIMESHEET_REJECTED" : status}
            />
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
            aria-label={t("timesheets.daily.viewDetail")}
            onClick={() => router.push(`/time/me/activities/${row.workDate}`)}
          >
            <Eye size={16} className="text-muted-foreground" aria-hidden />
          </Button>
        ),
      },
    ],
    [router],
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
        filterExtras={
          <div className="flex w-64 min-w-0 flex-col gap-1">
            <Label htmlFor="daily-self-period" className="text-xs font-medium text-muted-foreground">
              {t("timesheets.periodFilter")}
            </Label>
            <DateRangePicker
              id="daily-self-period"
              from={from}
              to={to}
              className="h-8"
              placeholder={t("timesheets.periodPlaceholder")}
              clearAriaLabel={t("timesheets.periodClear")}
              onChange={(range) =>
                patchParams({ from: range.from || null, to: range.to || null, tsPage: "1" })
              }
            />
          </div>
        }
        pagination={{
          totalItems: meta?.total ?? 0,
          currentPage: page,
          pageSize,
          order: "DESC",
          onPageChange: (nextPage) => patchParams({ tsPage: String(nextPage) }),
          onPageSizeChange: (size) => patchParams({ tsLimit: String(size), tsPage: "1" }),
        }}
        onRowClick={(row) => openDay(row.workDate)}
        headerActions={
          canWrite ? (
            <Button type="button" onClick={() => openDay(today)}>
              <SquarePen size={16} aria-hidden />
              {t("timesheets.daily.fill")}
            </Button>
          ) : null
        }
      />
    </div>
  );
}
