"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ClockAlert, QrCode } from "lucide-react";
import { toast } from "sonner";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAttendanceLateNotice,
  useAttendanceList,
  useAttendanceToday,
} from "@/hooks/useAttendance";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatBusinessDate, formatInstant } from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";
import type {
  AttendanceDto,
  AttendanceStatusDto,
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

function isClosedForDeclarations(status: AttendanceStatusDto): boolean {
  return status === "ON_LEAVE" || status === "ABSENT_NOTIFIED";
}

export function PresenceSelfPanel() {
  const hydrated = useIsHydrated();
  const [nowMs, setNowMs] = useState(0);
  useEffect(() => {
    const tick = () => setNowMs(Date.now());
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, []);
  const session = useSessionUser();
  const timezone = session?.timezone ?? "UTC";
  const range = monthRange(timezone);
  const listQuery = useAttendanceList(range);
  const todayQuery = useAttendanceToday();
  const lateNotice = useAttendanceLateNotice();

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
      <CanCatalog permission={CATALOG_PERMISSION.attendanceWrite}>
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
      </CanCatalog>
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
      isLoading={listQuery.isPending}
      searchKey={["workDate", "status"]}
      headerActions={headerActions}
    />
  );
}