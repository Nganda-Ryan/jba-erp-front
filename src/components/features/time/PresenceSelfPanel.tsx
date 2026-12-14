"use client";

import { useMemo } from "react";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useAttendanceList } from "@/hooks/useAttendance";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import { formatBusinessDate, formatInstant } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";
import type {
  AttendanceDto,
  AttendanceWorkModeDto,
} from "@/types/dto/attendance/attendance.dto";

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

function workModeLabel(mode: AttendanceWorkModeDto | null): string {
  if (!mode) return "—";
  if (mode === "CLIENT_SITE") return t("time.presence.mode.CLIENT_SITE");
  if (mode === "OFFICE") return t("status.OFFICE");
  return t("status.REMOTE");
}

export function PresenceSelfPanel() {
  const session = useSessionUser();
  const timezone = session?.timezone ?? "UTC";
  const range = monthRange(timezone);
  const listQuery = useAttendanceList(range);

  const rows =
    listQuery.data && !listQuery.data.error ? (listQuery.data.data ?? []) : [];
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("time.presence.loadError"))
      : listQuery.isError
        ? t("time.presence.loadError")
        : null;

  const columns = useMemo<TableColumn<AttendanceDto>[]>(
    () => [
      {
        key: "workDate",
        label: t("time.presence.col.date"),
        priority: "high",
        render: (_value, row) => formatBusinessDate(row.workDate),
      },
      {
        key: "status",
        label: t("time.presence.col.status"),
        priority: "high",
        render: (_value, row) => (
          <DomainStatusBadge code={attendanceBadgeCode(row.status)} />
        ),
      },
      {
        key: "declaredAt",
        label: t("time.presence.col.declaredAt"),
        priority: "medium",
        render: (_value, row) =>
          row.declaredAt ? formatInstant(row.declaredAt, timezone) : "—",
      },
      {
        key: "workMode",
        label: t("time.presence.col.mode"),
        priority: "low",
        render: (_value, row) => workModeLabel(row.workMode),
      },
    ],
    [timezone],
  );

  if (listError) {
    return <EmptyStatePanel message={listError} />;
  }

  return (
    <ResponsiveTable
      columns={columns}
      data={rows}
      keyField="workDate"
      isLoading={listQuery.isPending}
      searchKey={["workDate", "status"]}
    />
  );
}
