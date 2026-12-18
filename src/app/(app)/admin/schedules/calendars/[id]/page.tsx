"use client";

import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { MoreHorizontal, Pencil, Plus } from "lucide-react";
import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, type QueryTab } from "@/components/common/QueryTabNav";
import { DrawerHolidayForm } from "@/components/features/settings/schedules/DrawerHolidayForm";
import { DrawerWorkCalendarForm } from "@/components/features/settings/schedules/DrawerWorkCalendarForm";
import { HolidayExceptionCards } from "@/components/features/settings/schedules/HolidayExceptionCards";
import { WorkCalendarDetailSkeleton } from "@/components/features/settings/schedules/WorkCalendarDetailSkeleton";
import { WorkCalendarExceptionsPanel } from "@/components/features/settings/schedules/WorkCalendarExceptionsPanel";
import { WorkingDaysPills } from "@/components/features/settings/schedules/WorkingDaysPills";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCan, useCanAccess } from "@/hooks/useCan";
import {
  useCalendarHolidayDelete,
  useCalendarHolidaysRange,
  useWorkCalendar,
  type CalendarHolidayRange,
} from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { compareBusinessDates } from "@/lib/time/business-date";
import type { ApiResponse } from "@/types/api-response";
import type { CalendarHolidayDto } from "@/types/dto/organization/work-calendars.dto";

import { todayBusinessDate } from "@/components/features/settings/schedules/WorkCalendarPeriodView";

const WorkCalendarFullCalendar = dynamic(
  () =>
    import("@/components/features/settings/schedules/WorkCalendarFullCalendar").then(
      (module) => module.WorkCalendarFullCalendar,
    ),
  {
    ssr: false,
    loading: () => (
      <div
        className="min-h-28rem animate-pulse rounded-lg border border-border bg-muted/40"
        role="status"
        aria-label={t("layout.loading")}
      />
    ),
  },
);

const EMPTY_HOLIDAYS: CalendarHolidayDto[] = [];

type DetailTabId = "calendar" | "exceptions";

function initialVisibleRange(): CalendarHolidayRange {
  const anchor = todayBusinessDate();
  const [year, month] = anchor.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const monthStr = String(month).padStart(2, "0");
  return {
    from: `${year}-${monthStr}-01`,
    to: `${year}-${monthStr}-${String(lastDay).padStart(2, "0")}`,
  };
}

function sortedHolidays(
  data: ApiResponse<CalendarHolidayDto[]> | undefined,
): CalendarHolidayDto[] {
  if (!data || data.error || !data.data) return EMPTY_HOLIDAYS;
  return [...data.data].sort((a, b) =>
    compareBusinessDates(a.holidayDate, b.holidayDate),
  );
}

export default function WorkCalendarDetailPage() {
  const params = useParams<{ id: string }>();
  const calendarId = typeof params.id === "string" ? params.id : "";
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const activeTab: DetailTabId =
    tabParam === "exceptions" ? "exceptions" : "calendar";

  const access = useCanAccess(CATALOG_PERMISSION.workCalendarsRead);
  const canWrite = useCan(CATALOG_PERMISSION.workCalendarsWrite);

  const [visibleRange, setVisibleRange] =
    useState<CalendarHolidayRange>(initialVisibleRange);

  const listYear = Number.parseInt(visibleRange.from.slice(0, 4), 10);

  const calendarQuery = useWorkCalendar(
    calendarId,
    access.loaded && access.allowed,
  );
  const calendar =
    calendarQuery.data?.error || !calendarQuery.data?.data
      ? null
      : calendarQuery.data.data;
  const calendarReady = Boolean(calendar);

  const rangeHolidaysQuery = useCalendarHolidaysRange(
    calendarId,
    visibleRange,
    access.loaded && access.allowed && calendarReady && activeTab === "calendar",
  );

  const removeHoliday = useCalendarHolidayDelete();

  const rangeHolidays = useMemo(
    () => sortedHolidays(rangeHolidaysQuery.data),
    [rangeHolidaysQuery.data],
  );

  const detailTabs = useMemo<readonly QueryTab[]>(
    () => [
      {
        id: "calendar",
        label: t("schedules.detail.tab.calendar"),
        href: `${pathname}?tab=calendar`,
      },
      {
        id: "exceptions",
        label: t("schedules.detail.tab.exceptions"),
        href: `${pathname}?tab=exceptions`,
      },
    ],
    [pathname],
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

  const denied =
    calendarQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    calendarQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const isLoading = !access.loaded || (access.allowed && calendarQuery.isPending);
  const isForbidden = !access.allowed || denied;

  const loadError =
    calendarQuery.data?.error === true
      ? getApiErrorMessage(calendarQuery.data, t("schedules.detail.missing"))
      : calendarQuery.isError
        ? t("schedules.detail.missing")
        : null;

  const rangeHolidaysError =
    rangeHolidaysQuery.data?.error === true
      ? getApiErrorMessage(
          rangeHolidaysQuery.data,
          t("schedules.detail.holidaysLoadError"),
        )
      : rangeHolidaysQuery.isError
        ? t("schedules.detail.holidaysLoadError")
        : null;

  function openCreateHoliday(ymd?: string) {
    setEditingHoliday(null);
    setDefaultHolidayDate(ymd ?? null);
    setHolidayFormOpen(true);
  }

  function openEditHoliday(holiday: CalendarHolidayDto) {
    setEditingHoliday(holiday);
    setDefaultHolidayDate(null);
    setHolidayFormOpen(true);
  }

  function handleDayPress(
    ymd: string,
    existing: CalendarHolidayDto | null,
  ) {
    if (!canWrite) return;
    if (existing) {
      openEditHoliday(existing);
      return;
    }
    openCreateHoliday(ymd);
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
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={pageTitle}
        titleLoading={isLoading}
        pageDescription={
          calendar?.name ?? t("schedules.detail.pageDescription")
        }
        descriptionLoading={isLoading}
        trail={[
          {
            label: t("schedules.detail.trailParent"),
            href: "/admin/schedules?tab=calendars",
          },
        ]}
        onBack={() => router.push("/admin/schedules?tab=calendars")}
      />

      <Guard
        loaded={!isLoading}
        allowed={!isForbidden}
        loading={<WorkCalendarDetailSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {loadError ? (
          <p
            className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-destructive"
            role="alert"
          >
            {loadError}
          </p>
        ) : null}

        {!loadError && calendar ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
                <span className="text-muted-foreground">{calendar.timezone}</span>
                <WorkingDaysPills days={calendar.workingDays} />
              </div>
              {canWrite ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="shrink-0"
                      aria-label={t("schedules.detail.actionsMenu")}
                    >
                      <MoreHorizontal data-icon="inline-start" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-48">
                    <DropdownMenuItem onSelect={() => setCalendarFormOpen(true)}>
                      <Pencil aria-hidden />
                      {t("schedules.detail.edit")}
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => openCreateHoliday()}>
                      <Plus aria-hidden />
                      {t("schedules.detail.addHoliday")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>

            <QueryTabNav
              ariaLabel={t("schedules.detail.tabsAria")}
              tabs={detailTabs}
              activeId={activeTab}
              variant="detail"
            />

            {activeTab === "calendar" ? (
              <>
                <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(14rem,20rem)]">
                  <WorkCalendarFullCalendar
                    calendar={calendar}
                    holidays={rangeHolidays}
                    holidaysLoading={rangeHolidaysQuery.isFetching}
                    canWrite={canWrite}
                    onVisibleRangeChange={(range) => {
                      setVisibleRange((prev) =>
                        prev.from === range.from && prev.to === range.to
                          ? prev
                          : range,
                      );
                    }}
                    onDayPress={handleDayPress}
                  />

                  <Card
                    size="sm"
                    className="min-w-0 gap-0 border border-border py-0 shadow-none ring-0 lg:max-h-[40rem]"
                  >
                    <CardHeader className="border-b border-border px-3 py-2">
                      <CardTitle className="text-sm font-semibold">
                        {t("schedules.detail.holidaysTitle")}
                      </CardTitle>
                      <p className="text-xs font-normal text-muted-foreground">
                        {t("schedules.detail.holidaysRangeHint")}
                      </p>
                    </CardHeader>
                    <CardContent className="max-h-[32rem] overflow-y-auto p-2.5">
                      <HolidayExceptionCards
                        holidays={rangeHolidays}
                        isLoading={rangeHolidaysQuery.isPending}
                        error={rangeHolidaysError}
                        canWrite={canWrite}
                        onEdit={openEditHoliday}
                        onDelete={setDeleteHoliday}
                      />
                    </CardContent>
                  </Card>
                </div>

                <p className="inline-flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2.5 rounded-sm bg-[var(--color-jba-orange)] ring-1 ring-[var(--color-warning-700)]"
                      aria-hidden
                    />
                    {t("schedules.detail.type.holiday")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2.5 rounded-sm bg-violet-600 ring-1 ring-violet-800 dark:bg-violet-700 dark:ring-violet-400"
                      aria-hidden
                    />
                    {t("schedules.detail.type.catchup")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className="size-2.5 rounded-sm bg-muted ring-1 ring-border"
                      aria-hidden
                    />
                    {t("schedules.detail.calendar.nonWorkingDay")}
                  </span>
                </p>
              </>
            ) : null}

            {activeTab === "exceptions" ? (
              <WorkCalendarExceptionsPanel
                calendarId={calendarId}
                defaultYear={listYear}
                canWrite={canWrite}
                onAdd={() => openCreateHoliday()}
                onEdit={openEditHoliday}
                onDelete={setDeleteHoliday}
              />
            ) : null}
          </div>
        ) : null}

        {canWrite && calendar && calendarFormOpen ? (
          <DrawerWorkCalendarForm
            key={calendar.id}
            open
            calendar={calendar}
            onOpenChange={setCalendarFormOpen}
            onSaved={() => setCalendarFormOpen(false)}
          />
        ) : null}

        {canWrite && holidayFormOpen && calendar ? (
          <DrawerHolidayForm
            key={editingHoliday?.id ?? defaultHolidayDate ?? "create"}
            open
            calendarId={calendarId}
            calendarCode={calendar.code}
            calendarName={calendar.name}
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
      </Guard>
    </div>
  );
}
