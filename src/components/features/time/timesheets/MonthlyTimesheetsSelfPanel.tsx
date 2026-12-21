"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Eye } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useMyMonthlyTimesheetList } from "@/hooks/useDailyTimesheets";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { useSessionUser } from "@/store/sessionUserStore";
import type { MonthlyTimesheetDto } from "@/types/dto/timesheets/daily-timesheets.dto";

const DEFAULT_PAGE_SIZE = 20;

function parsePositiveInteger(value: string | null, fallback: number, maximum = 100): number {
  const parsed = Number.parseInt(value ?? "", 10);
  return Number.isFinite(parsed) && parsed > 0 ? Math.min(parsed, maximum) : fallback;
}

export function MonthlyTimesheetsSelfPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const month = searchParams.get("month") ?? "";
  const page = parsePositiveInteger(searchParams.get("mtPage"), 1);
  const pageSize = parsePositiveInteger(searchParams.get("mtLimit"), DEFAULT_PAGE_SIZE);

  const listQuery = useMemo(
    () => ({
      page,
      limit: pageSize,
      order: "DESC" as const,
      month: month || undefined,
    }),
    [month, page, pageSize],
  );
  const list = useMyMonthlyTimesheetList(listQuery, Boolean(session?.userId));
  const meta = list.data?.error ? null : list.data?.data?.meta;
  const items = list.data?.error ? [] : (list.data?.data?.items ?? []);

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "timesheets");
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  function openSheet(sheetId: string) {
    router.push(`/time/me/timesheets/${sheetId}`);
  }

  const columns = useMemo<TableColumn<MonthlyTimesheetDto>[]>(
    () => [
      {
        key: "month",
        label: t("timesheets.monthly.month"),
        priority: "high",
        render: (_v, row) => row.month,
      },
      {
        key: "workedHours",
        label: t("timesheets.col.totalHours"),
        render: (_v, row) => `${row.workedHours} h`,
      },
      {
        key: "leaveDays",
        label: t("timesheets.monthly.leave"),
        render: (_v, row) => String(row.leaveDays),
      },
      {
        key: "absenceDays",
        label: t("timesheets.monthly.absence"),
        render: (_v, row) => String(row.absenceDays),
      },
      {
        key: "missingDays",
        label: t("timesheets.monthly.missing"),
        render: (_v, row) => String(row.missingDays),
      },
      {
        key: "actions",
        label: t("timesheets.col.actions"),
        render: (_v, row) => (
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("timesheets.monthly.detail")}
            onClick={() => openSheet(row.id)}
          >
            <Eye size={16} className="text-muted-foreground" aria-hidden />
          </Button>
        ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-3">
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
          <div className="flex w-40 flex-col gap-1">
            <Label htmlFor="monthly-self-month" className="text-xs font-medium text-muted-foreground">
              {t("timesheets.monthly.month")}
            </Label>
            <Input
              id="monthly-self-month"
              value={month}
              placeholder="2027-02"
              className="h-8"
              onChange={(event) => patchParams({ month: event.target.value || null, mtPage: "1" })}
            />
          </div>
        }
        pagination={{
          totalItems: meta?.total ?? 0,
          currentPage: page,
          pageSize,
          order: "DESC",
          onPageChange: (nextPage) => patchParams({ mtPage: String(nextPage) }),
          onPageSizeChange: (size) => patchParams({ mtLimit: String(size), mtPage: "1" }),
        }}
        onRowClick={(row) => openSheet(row.id)}
      />
    </div>
  );
}
