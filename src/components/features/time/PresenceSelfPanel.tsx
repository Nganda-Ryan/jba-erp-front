"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ClockAlert, QrCode } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAttendanceLateNotice,
  useAttendanceToday,
  useMyAttendanceList,
} from "@/hooks/useAttendance";
import { useCan } from "@/hooks/useCan";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import { attendanceStatusLabel } from "@/lib/attendance/attendance-status-label";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatBusinessDate, formatInstant } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";
import type {
  AttendanceDto,
  AttendanceStatusDto,
  AttendanceWorkModeDto,
} from "@/types/dto/attendance/attendance.dto";

const DEFAULT_PAGE_SIZE = 20;
const DATE_FILTER_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const ATTENDANCE_STATUS_FILTERS: AttendanceStatusDto[] = [
  "PENDING",
  "PRESENT",
  "LATE_NOTIFIED",
  "LATE_UNNOTIFIED",
  "ABSENT_NOTIFIED",
  "ABSENT_UNNOTIFIED",
  "ABSENT_UNJUSTIFIED",
  "ABSENT_JUSTIFIED",
  "ON_LEAVE",
];

function ymdInTimeZone(timeZone: string, date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function monthRange(timeZone: string): { from: string; to: string } {
  const to = ymdInTimeZone(timeZone);
  const [year, month] = to.split("-");
  return { from: `${year}-${month}-01`, to };
}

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

function parseStatus(value: string | null): AttendanceStatusDto | undefined {
  const normalized = value?.toUpperCase();
  return ATTENDANCE_STATUS_FILTERS.includes(normalized as AttendanceStatusDto)
    ? (normalized as AttendanceStatusDto)
    : undefined;
}

function workModeLabel(mode: AttendanceWorkModeDto | null): string {
  if (!mode) return t("time.presence.unset");
  if (mode === "CLIENT_SITE") return t("time.presence.mode.CLIENT_SITE");
  if (mode === "OFFICE") return t("status.OFFICE");
  return t("status.REMOTE");
}

function isClosedForDeclarations(status: AttendanceStatusDto): boolean {
  return status === "ON_LEAVE" || status === "ABSENT_NOTIFIED";
}

export function PresenceSelfPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const hydrated = useIsHydrated();
  const [nowMs, setNowMs] = useState(0);
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const canWrite = useCan(CATALOG_PERMISSION.attendanceWrite);
  const session = useSessionUser();
  const timezone = session?.timezone ?? "UTC";
  const defaultRange = monthRange(timezone);
  const from =
    searchParams.get("presFrom") &&
    DATE_FILTER_PATTERN.test(searchParams.get("presFrom")!)
      ? searchParams.get("presFrom")!
      : defaultRange.from;
  const to =
    searchParams.get("presTo") &&
    DATE_FILTER_PATTERN.test(searchParams.get("presTo")!)
      ? searchParams.get("presTo")!
      : defaultRange.to;
  const status = parseStatus(searchParams.get("presStatus"));
  const page = parsePositiveInteger(searchParams.get("presPage"), 1);
  const pageSize = parsePositiveInteger(
    searchParams.get("presLimit"),
    DEFAULT_PAGE_SIZE,
    100,
  );

  const listQuery = useMemo(
    () => ({
      from,
      to,
      status,
      page,
      limit: pageSize,
      order: "DESC" as const,
    }),
    [from, page, pageSize, status, to],
  );

  const listQueryResult = useMyAttendanceList(listQuery, Boolean(session?.userId));
  const todayQuery = useAttendanceToday();
  const lateNotice = useAttendanceLateNotice();

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "presence");
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  const today =
    todayQuery.data && !todayQuery.data.error ? todayQuery.data.data : null;
  const actionsLoading = !hydrated || (todayQuery.isPending && !today);

  async function runLateNotice() {
    const toastId = toast.loading(t("time.presence.today.lateNoticeSaving"));
    const res = await lateNotice.mutateAsync({});
    if (res.error || !res.data) {
      toast.error(
        getApiErrorMessage(res, t("errors.attendance.lateNotice")),
        { id: toastId },
      );
      return;
    }
    const at = res.data.attendance.lateNoticeAt;
    toast.success(
      t("time.presence.today.lateNoticeDone", undefined, {
        time: at ? formatInstant(at, timezone) : "",
      }),
      { id: toastId },
    );
    if (res.data.remindClient) {
      toast.message(t("time.presence.regieRemindClient"));
    }
  }

  const rows =
    listQueryResult.data && !listQueryResult.data.error
      ? (listQueryResult.data.data?.items ?? [])
      : [];
  const meta =
    listQueryResult.data && !listQueryResult.data.error
      ? listQueryResult.data.data?.meta
      : null;
  const listError =
    listQueryResult.data?.error === true
      ? getApiErrorMessage(listQueryResult.data, t("time.presence.loadError"))
      : listQueryResult.isError
        ? t("time.presence.loadError")
        : null;

  const columnFilterSelection: Record<string, string> = {};
  if (status) columnFilterSelection.presStatus = status;

  const columns: TableColumn<AttendanceDto>[] = [
    {
      key: "workDate",
      label: t("time.presence.col.date"),
      priority: "high",
      render: (_value, row) => formatBusinessDate(row.workDate),
    },
    {
      key: "status",
      filterKey: "presStatus",
      label: t("time.presence.col.status"),
      priority: "high",
      filter: {
        values: ATTENDANCE_STATUS_FILTERS.map((value) => ({
          value,
          label: attendanceStatusLabel(value),
        })),
      },
      render: (_value, row) => (
        <DomainStatusBadge code={attendanceBadgeCode(row.status)} />
      ),
    },
    {
      key: "declaredAt",
      label: t("time.presence.col.declaredAt"),
      priority: "medium",
      render: (_value, row) =>
        row.declaredAt
          ? formatInstant(row.declaredAt, timezone)
          : t("time.presence.unset"),
    },
    {
      key: "workMode",
      label: t("time.presence.col.mode"),
      priority: "low",
      render: (_value, row) => workModeLabel(row.workMode),
    },
  ];

  const periodFilter = (
    <div className="flex w-64 min-w-0 flex-col gap-1">
      <Label
        htmlFor="presence-self-period"
        className="text-xs font-medium text-muted-foreground"
      >
        {t("time.presence.periodFilter")}
      </Label>
      <DateRangePicker
        id="presence-self-period"
        from={from}
        to={to}
        className="h-8"
        placeholder={t("time.presence.periodPlaceholder")}
        clearAriaLabel={t("time.presence.periodClear")}
        onChange={(range) =>
          patchParams({
            presFrom: range.from || null,
            presTo: range.to || null,
            presPage: "1",
          })
        }
      />
    </div>
  );

  let headerActions: ReactNode = null;
  if (actionsLoading) {
    headerActions = (
      <div className="flex flex-wrap items-center gap-2">
        <Skeleton className="size-9 md:h-8 md:w-36" />
        <Skeleton className="size-9 md:h-8 md:w-40" />
      </div>
    );
  } else if (today && !todayQuery.data?.error) {
    const noticed = Boolean(today.lateNoticeAt);
    const closed = isClosedForDeclarations(today.status);
    const windowOpen =
      nowMs > 0 && Date.parse(today.lateNoticeClosesAt) > nowMs;
    const showLateNotice = !noticed && !closed && windowOpen;
    headerActions = (
      canWrite ? (
        <div className="flex flex-row flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            className="h-8 max-md:size-9 max-md:px-0"
            asChild
          >
            <Link href="/time/punch" aria-label={t("time.presence.kioskLink")}>
              <QrCode size={16} aria-hidden />
              <span className="hidden md:inline">{t("time.presence.kioskLink")}</span>
            </Link>
          </Button>
          {showLateNotice ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-8 max-md:size-9 max-md:px-0"
              disabled={lateNotice.isPending}
              aria-label={
                lateNotice.isPending
                  ? t("time.presence.today.lateNoticeSaving")
                  : t("time.presence.today.lateNotice")
              }
              onClick={() => void runLateNotice()}
            >
              <ClockAlert size={16} aria-hidden />
              <span className="hidden md:inline">
                {lateNotice.isPending
                  ? t("time.presence.today.lateNoticeSaving")
                  : t("time.presence.today.lateNotice")}
              </span>
            </Button>
          ) : null}
        </div>
      ) : null
    );
  }

  if (listError) {
    return <EmptyStatePanel message={listError} />;
  }

  return (
    <ResponsiveTable
      columns={columns}
      data={rows}
      keyField="workDate"
      isLoading={listQueryResult.isPending}
      showSearch={false}
      filterExtras={periodFilter}
      initialSelectedFilters={columnFilterSelection}
      headerActions={headerActions}
      pagination={{
        totalItems: meta?.total ?? 0,
        currentPage: page,
        pageSize,
        order: "DESC",
        onPageChange: (nextPage) =>
          patchParams({ presPage: String(nextPage) }),
        onPageSizeChange: (size) =>
          patchParams({ presLimit: String(size), presPage: "1" }),
        onFilterChange: (next) =>
          patchParams({
            presStatus: next.presStatus || null,
            presPage: "1",
          }),
      }}
    />
  );
}