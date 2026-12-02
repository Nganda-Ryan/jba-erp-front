"use client";

import { useMemo, useState } from "react";
import { Info, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";

import { Can } from "@/components/auth/Can";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerHolidayForm } from "@/components/features/settings/schedules/DrawerHolidayForm";
import { DrawerWorkCalendarForm } from "@/components/features/settings/schedules/DrawerWorkCalendarForm";
import { HolidayExceptionCards } from "@/components/features/settings/schedules/HolidayExceptionCards";
import {
  todayBusinessDate,
  WorkCalendarPeriodView,
  type CalendarPeriodMode,
} from "@/components/features/settings/schedules/WorkCalendarPeriodView";
import { WorkingDaysPills } from "@/components/features/settings/schedules/WorkingDaysPills";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  useCalendarHolidayDelete,
  useCalendarHolidays,
  useWorkCalendar,
} from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ROLE } from "@/lib/rbac/roles";
import {
  addBusinessDays,
  parseBusinessDateParts,
} from "@/lib/time/business-date";
import { weekStart } from "@/lib/time/week";
import type { CalendarHolidayDto } from "@/types/dto/organization/work-calendars.dto";

const SCHEDULE_WRITE_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;
const EMPTY_HOLIDAYS: CalendarHolidayDto[] = [];

function yearsForPeriod(mode: CalendarPeriodMode, anchor: string): number[] {
  const parts = parseBusinessDateParts(anchor);
  if (!parts) return [new Date().getFullYear()];

  if (mode === "week") {
    const start = weekStart(anchor);
    const end = addBusinessDays(start, 6);
    const startYear = parseBusinessDateParts(start)?.year ?? parts.year;
    const endYear = parseBusinessDateParts(end)?.year ?? parts.year;
    return startYear === endYear ? [startYear] : [startYear, endYear];
  }

  if (mode === "quarter") {
    const endMonth = parts.month + 2;
    if (endMonth > 12) return [parts.year, parts.year + 1];
    return [parts.year];
  }

  return [parts.year];
}

export function WorkCalendarDetailClient({ calendarId }: { calendarId: string }) {
  const [mode, setMode] = useState<CalendarPeriodMode>("month");
  const [anchor, setAnchor] = useState(() => todayBusinessDate());
  const years = yearsForPeriod(mode, anchor);
  const primaryYear = years[0]!;
  const secondaryYear = years[1] ?? null;

  const calendarQuery = useWorkCalendar(calendarId);
  const holidaysQuery = useCalendarHolidays(calendarId, primaryYear);
  const nextYearQuery = useCalendarHolidays(
    calendarId,
    secondaryYear ?? primaryYear,
    secondaryYear != null,
  );
  const removeHoliday = useCalendarHolidayDelete();

  const calendar =
    calendarQuery.data?.error || !calendarQuery.data?.data
      ? null
      : calendarQuery.data.data;

  const holidays = useMemo(() => {
    const map = new Map<string, CalendarHolidayDto>();
    const primary =
      holidaysQuery.data?.error || !holidaysQuery.data?.data
        ? EMPTY_HOLIDAYS
        : holidaysQuery.data.data;
    for (const item of primary) map.set(item.id, item);
    if (secondaryYear != null) {
      const secondary =
        nextYearQuery.data?.error || !nextYearQuery.data?.data
          ? EMPTY_HOLIDAYS
          : nextYearQuery.data.data;
      for (const item of secondary) map.set(item.id, item);
    }
    return [...map.values()];
  }, [
    holidaysQuery.data,
    nextYearQuery.data,
    secondaryYear,
  ]);

  const holidaysForCards = useMemo(
    () => holidays.filter((item) => item.holidayDate.startsWith(`${primaryYear}-`)),
    [holidays, primaryYear],
  );

  const [calendarFormOpen, setCalendarFormOpen] = useState(false);
  const [holidayFormOpen, setHolidayFormOpen] = useState(false);
  const [editingHoliday, setEditingHoliday] =
    useState<CalendarHolidayDto | null>(null);
  const [defaultHolidayDate, setDefaultHolidayDate] = useState<string | null>(
    null,
  );
  const [deleteHoliday, setDeleteHoliday] =
    useState<CalendarHolidayDto | null>(null);

  const loadError =
    calendarQuery.data?.error === true
      ? getApiErrorMessage(calendarQuery.data, t("schedules.detail.missing"))
      : calendarQuery.isError
        ? t("schedules.detail.missing")
        : null;

  const holidaysError =
    holidaysQuery.data?.error === true
      ? getApiErrorMessage(
          holidaysQuery.data,
          t("schedules.detail.holidaysLoadError"),
        )
      : holidaysQuery.isError
        ? t("schedules.detail.holidaysLoadError")
        : null;

  function openCreateHoliday(ymd?: string) {
    setEditingHoliday(null);
    setDefaultHolidayDate(ymd ?? null);
    setHolidayFormOpen(true);
  }

  async function confirmDeleteHoliday() {
    if (!deleteHoliday) return;
    const toastId = toast.loading(t("schedules.holiday.deleting"));
    const res = await removeHoliday.mutateAsync(deleteHoliday.id);
    if (res.error) {
      toast.error(
        getApiErrorMessage(res, t("schedules.detail.holidaysLoadError")),
        { id: toastId },
      );
      return;
    }
    toast.success(t("schedules.holiday.deleted"), { id: toastId });
    setDeleteHoliday(null);
  }

  const pageTitle = calendar?.code ?? t("schedules.calendars.title");

  return (
    <>
      <PageBreadcrumb
        pageTitle={pageTitle}
        pageDescription={
          calendar?.name ?? "Jours travaillés, fériés et rattrapages."
        }
        trail={[
          {
            label: "Horaires & Telegram",
            href: "/admin/schedules?tab=calendars",
          },
          {
            label: t("schedules.calendars.title"),
            href: "/admin/schedules?tab=calendars",
          },
        ]}
      />

      {loadError ? (
        <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-destructive">
          {loadError}
        </p>
      ) : null}

      {!loadError && (calendarQuery.isPending || !calendar) ? (
        <p className="text-sm text-muted-foreground">Chargement…</p>
      ) : null}

      {!loadError && calendar ? (
        <div className="flex flex-col gap-3">
          <div
            role="status"
            className="flex items-start gap-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-950 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100 sm:text-sm"
          >
            <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
            <p>{t("schedules.detail.banner")}</p>
          </div>

          <Card size="sm" className="gap-0 py-0">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-border px-3 py-2.5">
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <CardTitle className="text-base font-bold tracking-tight">
                    {calendar.code}
                  </CardTitle>
                  {calendar.name ? (
                    <span className="text-sm text-muted-foreground">
                      {calendar.name}
                    </span>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                  <span className="text-muted-foreground">
                    {calendar.timezone}
                  </span>
                  <WorkingDaysPills days={calendar.workingDays} />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Can rolesAny={SCHEDULE_WRITE_ROLES}>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setCalendarFormOpen(true)}
                  >
                    <Pencil size={14} aria-hidden />
                    {t("schedules.detail.edit")}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => openCreateHoliday()}
                  >
                    <Plus size={14} aria-hidden />
                    {t("schedules.detail.addHoliday")}
                  </Button>
                </Can>
              </div>
            </CardHeader>
          </Card>

          <div className="grid gap-3 lg:grid-cols-[minmax(14rem,20rem)_minmax(0,1fr)]">
            <Card size="sm" className="min-w-0 gap-0 py-0">
              <CardHeader className="border-b border-border px-3 py-2">
                <CardTitle className="text-sm font-semibold">
                  {t("schedules.detail.holidaysTitle")}
                  <span className="ml-1 font-normal text-muted-foreground">
                    {primaryYear}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="max-h-[34rem] overflow-y-auto p-2.5">
                <HolidayExceptionCards
                  holidays={holidaysForCards}
                  isLoading={holidaysQuery.isPending}
                  error={holidaysError}
                  onEdit={(holiday) => {
                    setEditingHoliday(holiday);
                    setDefaultHolidayDate(null);
                    setHolidayFormOpen(true);
                  }}
                  onDelete={setDeleteHoliday}
                />
              </CardContent>
            </Card>

            <Card size="sm" className="min-w-0 gap-0 py-0">
              <CardHeader className="border-b border-border px-3 py-2">
                <CardTitle className="text-sm font-semibold">
                  {t("schedules.detail.yearView")}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3">
                <WorkCalendarPeriodView
                  mode={mode}
                  onModeChange={setMode}
                  anchor={anchor}
                  onAnchorChange={setAnchor}
                  holidays={holidays}
                  onDayClick={(ymd) => {
                    const existing = holidays.find(
                      (holiday) => holiday.holidayDate === ymd,
                    );
                    if (existing) {
                      setEditingHoliday(existing);
                      setDefaultHolidayDate(null);
                      setHolidayFormOpen(true);
                      return;
                    }
                    openCreateHoliday(ymd);
                  }}
                />
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}

      {calendar && calendarFormOpen ? (
        <DrawerWorkCalendarForm
          key={calendar.id}
          open
          calendar={calendar}
          onOpenChange={setCalendarFormOpen}
          onSaved={() => setCalendarFormOpen(false)}
        />
      ) : null}

      {holidayFormOpen ? (
        <DrawerHolidayForm
          key={editingHoliday?.id ?? defaultHolidayDate ?? "create"}
          open
          calendarId={calendarId}
          holiday={editingHoliday}
          defaultDate={defaultHolidayDate}
          onOpenChange={(open) => {
            setHolidayFormOpen(open);
            if (!open) {
              setEditingHoliday(null);
              setDefaultHolidayDate(null);
            }
          }}
          onSaved={() => undefined}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteHoliday)}
        onOpenChange={(open) => {
          if (!open) setDeleteHoliday(null);
        }}
        title={t("schedules.holiday.deleteTitle")}
        description={t("schedules.holiday.deleteDescription")}
        confirmLabel={t("schedules.holiday.delete")}
        confirmVariant="destructive"
        pending={removeHoliday.isPending}
        onConfirm={() => void confirmDeleteHoliday()}
      />
    </>
  );
}
