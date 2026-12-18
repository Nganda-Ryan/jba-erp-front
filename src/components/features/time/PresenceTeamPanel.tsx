"use client";

import { useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { DateRangePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useTeamAttendanceList,
  useTeamRegister,
  useTeamRegisterValidate,
} from "@/hooks/useAttendance";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import { attendanceStatusLabel } from "@/lib/attendance/attendance-status-label";
import { formatBusinessDate, formatInstant, todayBusinessDateInTimeZone } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";
import type { AttendanceStatusDto, AttendanceWorkModeDto } from "@/types/dto/attendance/attendance.dto";
import type { TeamAttendanceListItemDto } from "@/types/dto/attendance/attendance-registers.dto";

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

type TeamAttendanceRow = TeamAttendanceListItemDto & { listKey: string };

export function PresenceTeamPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const timezone = session?.timezone ?? "UTC";
  const today = todayBusinessDateInTimeZone(timezone);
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

  const listQueryResult = useTeamAttendanceList(listQuery, Boolean(session?.userId));
  const todayRegister = useTeamRegister({ date: today });
  const validateRegister = useTeamRegisterValidate();

  const registers =
    todayRegister.data && !todayRegister.data.error
      ? (todayRegister.data.data?.registers ?? [])
      : [];
  const canValidate = registers.some(
    (register) =>
      register.controllerUserId === session?.userId && !register.validatedAt,
  );

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    next.set("tab", "presence");
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`, { scroll: false });
  }

  async function runValidate() {
    const toastId = toast.loading(t("time.presence.team.validating"));
    const res = await validateRegister.mutateAsync({ date: today });
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.attendance.teamValidate"),
      });
      return;
    }
    toast.success(t("time.presence.team.validated"), { id: toastId });
  }

  const rows: TeamAttendanceRow[] =
    listQueryResult.data && !listQueryResult.data.error
      ? (listQueryResult.data.data?.items ?? []).map((row) => ({
          ...row,
          listKey: row.id ?? `${row.userId}:${row.workDate}`,
        }))
      : [];
  const meta =
    listQueryResult.data && !listQueryResult.data.error
      ? listQueryResult.data.data?.meta
      : null;
  const listError =
    listQueryResult.data?.error === true
      ? getApiErrorMessage(listQueryResult.data, t("time.presence.team.loadError"))
      : listQueryResult.isError
        ? t("time.presence.team.loadError")
        : null;

  const columnFilterSelection: Record<string, string> = {};
  if (status) columnFilterSelection.presStatus = status;

  const columns: TableColumn<TeamAttendanceRow>[] = [
    {
      key: "fullName",
      label: t("time.presence.team.col.person"),
      priority: "high",
      render: (_value, row) => (
        <UserChip user={{ fullName: row.fullName }} />
      ),
    },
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
        htmlFor="presence-team-period"
        className="text-xs font-medium text-muted-foreground"
      >
        {t("time.presence.periodFilter")}
      </Label>
      <DateRangePicker
        id="presence-team-period"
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

  if (listError) {
    return <EmptyStatePanel message={listError} />;
  }

  return (
    <ResponsiveTable
      columns={columns}
      data={rows}
      keyField="listKey"
      isLoading={listQueryResult.isPending}
      showSearch={false}
      filterExtras={periodFilter}
      initialSelectedFilters={columnFilterSelection}
      headerActions={
        canValidate ? (
          <Button
            type="button"
            size="sm"
            className="h-8"
            disabled={validateRegister.isPending}
            onClick={() => void runValidate()}
          >
            {validateRegister.isPending
              ? t("time.presence.team.validating")
              : t("time.presence.team.validate")}
          </Button>
        ) : null
      }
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