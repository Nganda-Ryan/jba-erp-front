"use client";

import { useMemo, type ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { DomainStatusBadge } from "@/components/common/DomainStatusBadge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useMonthlyRegister,
  useTeamRegister,
  useTeamRegisterValidate,
} from "@/hooks/useAttendance";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import {
  formatInstant,
  isBusinessDate,
  parseBusinessDateParts,
  todayBusinessDateInTimeZone,
} from "@/lib/time";
import { useSessionUser } from "@/store/sessionUserStore";
import type { TeamRegisterLineDto } from "@/types/dto/attendance/attendance-registers.dto";
import type { MonthlyRegisterLineDto } from "@/types/dto/attendance/monthly-register.dto";
import type { AttendanceWorkModeDto } from "@/types/dto/attendance/attendance.dto";

type PresenceView = "day" | "month";

type DayRow = TeamRegisterLineDto & {
  registerId: string;
  teamLeadUserId: string | null;
  teamLeadFullName: string | null;
  validatedAt: string | null;
};

type MonthRow = MonthlyRegisterLineDto & {
  rowId: string;
  leadUserId: string;
  leadFullName: string | null;
};

const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

function previousCalendarMonth(isoDate: string): string {
  const parts = parseBusinessDateParts(isoDate);
  if (!parts) return isoDate.slice(0, 7);
  const monthIndex = parts.month - 2;
  const year = monthIndex < 0 ? parts.year - 1 : parts.year;
  const month = monthIndex < 0 ? 12 : monthIndex + 1;
  return `${year}-${String(month).padStart(2, "0")}`;
}

function parseView(value: string | null): PresenceView {
  return value === "month" ? "month" : "day";
}

function workModeLabel(mode: AttendanceWorkModeDto | null): string {
  if (!mode) return t("time.presence.team.modeUnset");
  if (mode === "CLIENT_SITE") return t("time.presence.mode.CLIENT_SITE");
  if (mode === "OFFICE") return t("status.OFFICE");
  return t("status.REMOTE");
}

function justificationLabel(
  value: TeamRegisterLineDto["justification"],
): string {
  if (value === "RECEIVED") return t("time.presence.team.justificationReceived");
  if (value === "AWAITING") return t("time.presence.team.justificationAwaiting");
  return t("time.presence.team.justificationNone");
}

export function PresenceTeamPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useSessionUser();
  const timezone = session?.timezone ?? "UTC";
  const today = todayBusinessDateInTimeZone(timezone);
  const view = parseView(searchParams.get("presenceView"));
  const dateParam = searchParams.get("date");
  const monthParam = searchParams.get("month");
  const workDate =
    dateParam && isBusinessDate(dateParam) ? dateParam : today;
  const month =
    monthParam && MONTH_PATTERN.test(monthParam)
      ? monthParam
      : previousCalendarMonth(today);

  const dayQuery = useTeamRegister({ date: workDate }, view === "day");
  const monthQuery = useMonthlyRegister({ month }, view === "month");
  const validateRegister = useTeamRegisterValidate();

  const registers =
    dayQuery.data && !dayQuery.data.error
      ? (dayQuery.data.data?.registers ?? [])
      : [];
  const dayRows: DayRow[] = registers.flatMap((register) =>
    register.lines.map((line) => ({
      ...line,
      registerId: register.id,
      teamLeadUserId: register.teamLeadUserId,
      teamLeadFullName: register.teamLeadFullName,
      validatedAt: register.validatedAt,
    })),
  );

  const teams =
    monthQuery.data && !monthQuery.data.error
      ? (monthQuery.data.data?.teams ?? [])
      : [];
  const monthRows: MonthRow[] = teams.flatMap((team) =>
    team.members.map((member) => ({
      ...member,
      rowId: `${team.leadUserId}:${member.userId}`,
      leadUserId: team.leadUserId,
      leadFullName: team.leadFullName,
    })),
  );

  const canValidate = registers.some(
    (register) =>
      register.controllerUserId === session?.userId && !register.validatedAt,
  );

  function patchParams(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    router.replace(`${pathname}?${next.toString()}`);
  }

  async function runValidate() {
    const toastId = toast.loading(t("time.presence.team.validating"));
    const res = await validateRegister.mutateAsync({ date: workDate });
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

  const dayColumns = useMemo<TableColumn<DayRow>[]>(
    () => [
      {
        key: "fullName",
        label: t("time.presence.team.col.person"),
        priority: "high",
        render: (_value, row) => (
          <UserChip user={{ fullName: row.fullName }} />
        ),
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
          row.declaredAt
            ? formatInstant(row.declaredAt, timezone)
            : t("time.presence.team.undeclared"),
      },
      {
        key: "workMode",
        label: t("time.presence.col.mode"),
        priority: "low",
        render: (_value, row) => workModeLabel(row.workMode),
      },
      {
        key: "justification",
        label: t("time.presence.team.col.justification"),
        priority: "low",
        render: (_value, row) => justificationLabel(row.justification),
      },
      {
        key: "teamLeadUserId",
        label: t("time.presence.team.col.lead"),
        priority: "low",
        render: (_value, row) =>
          row.teamLeadUserId ? (
            row.teamLeadFullName ? (
              <UserChip user={{ fullName: row.teamLeadFullName }} variant="name" />
            ) : (
              <span className="text-muted-foreground">
                {t("people.userChip.unavailable")}
              </span>
            )
          ) : (
            t("time.presence.team.leadUnset")
          ),
      },
    ],
    [timezone],
  );

  const monthColumns = useMemo<TableColumn<MonthRow>[]>(
    () => [
      {
        key: "fullName",
        label: t("time.presence.team.col.person"),
        priority: "high",
        render: (_value, row) => (
          <UserChip user={{ fullName: row.fullName }} />
        ),
      },
      {
        key: "leadFullName",
        label: t("time.presence.team.col.lead"),
        priority: "medium",
        render: (_value, row) =>
          row.leadFullName ?? t("time.presence.team.leadUnset"),
      },
      {
        key: "presentDays",
        label: t("time.presence.team.col.present"),
        priority: "high",
      },
      {
        key: "lateUnnotified",
        label: t("time.presence.team.col.lateUnnotified"),
        priority: "high",
      },
      {
        key: "lateNotified",
        label: t("time.presence.team.col.lateNotified"),
        priority: "medium",
      },
      {
        key: "leaveDays",
        label: t("time.presence.team.col.leave"),
        priority: "low",
      },
      {
        key: "unvalidatedDays",
        label: t("time.presence.team.col.unvalidated"),
        priority: "medium",
      },
    ],
    [],
  );

  const viewToggle = (
    <div className="flex flex-row gap-2">
      <Button
        type="button"
        size="sm"
        className="h-8"
        variant="outline"
        aria-current={view === "day" ? "page" : undefined}
        onClick={() => patchParams({ presenceView: "day" })}
      >
        {t("time.presence.team.viewDay")}
      </Button>
      <Button
        type="button"
        size="sm"
        className="h-8"
        variant="outline"
        aria-current={view === "month" ? "page" : undefined}
        onClick={() => patchParams({ presenceView: "month" })}
      >
        {t("time.presence.team.viewMonth")}
      </Button>
    </div>
  );

  let headerActions: ReactNode = viewToggle;
  if (view === "day" && canValidate) {
    headerActions = (
      <div className="flex flex-row flex-wrap items-center gap-2">
        {viewToggle}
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
      </div>
    );
  }

  const dayError =
    dayQuery.data?.error === true
      ? getApiErrorMessage(dayQuery.data, t("time.presence.team.loadError"))
      : dayQuery.isError
        ? t("time.presence.team.loadError")
        : null;
  const monthError =
    monthQuery.data?.error === true
      ? getApiErrorMessage(monthQuery.data, t("time.presence.team.loadError"))
      : monthQuery.isError
        ? t("time.presence.team.loadError")
        : null;

  if (view === "month") {
    return (
      <div className="flex flex-col gap-3">
        {monthError ? (
          <p className="text-sm text-destructive" role="alert">
            {monthError}
          </p>
        ) : null}
      <ResponsiveTable
        columns={monthColumns}
        data={monthRows}
        keyField="rowId"
        isLoading={monthQuery.isPending}
        searchKey={["fullName", "leadFullName"]}
        headerActions={headerActions}
        filterExtras={
          <div className="flex items-center gap-2">
            <Label htmlFor="presence-month" className="sr-only">
              {t("time.presence.team.month")}
            </Label>
            <Input
              id="presence-month"
              type="month"
              className="h-8 w-40"
              value={month}
              onChange={(event) =>
                patchParams({ month: event.target.value || null })
              }
            />
          </div>
        }
        filterExtrasActive={month !== previousCalendarMonth(today)}
        onResetFilterExtras={() => patchParams({ month: null })}
      />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {dayError ? (
        <p className="text-sm text-destructive" role="alert">
          {dayError}
        </p>
      ) : null}
    <ResponsiveTable
      columns={dayColumns}
      data={dayRows}
      keyField="attendanceId"
      isLoading={dayQuery.isPending}
      searchKey={["fullName"]}
      headerActions={headerActions}
      filterExtras={
        <DatePicker
          value={workDate}
          onChange={(value) => patchParams({ date: value || null })}
          locale="fr"
        />
      }
      filterExtrasActive={workDate !== today}
      onResetFilterExtras={() => patchParams({ date: null })}
    />
    </div>
  );
}
