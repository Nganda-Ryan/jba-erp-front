"use client";

import { useMemo } from "react";
import type { DatesSetArg, EventClickArg, EventInput } from "@fullcalendar/core";
import frLocale from "@fullcalendar/core/locales/fr";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import listPlugin from "@fullcalendar/list";
import FullCalendar from "@fullcalendar/react";

import { t } from "@/i18n/t";
import { isWorkingCivilDate } from "@/lib/time/calendar-holiday-working";
import type {
  CalendarHolidayDto,
  WeekdayCode,
  WorkCalendarDto,
} from "@/types/dto/organization/work-calendars.dto";

import "./work-calendar-fullcalendar.css";

function localDateToYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function fullCalendarVisibleRange(arg: DatesSetArg): {
  from: string;
  to: string;
} {
  const endInclusive = new Date(arg.end);
  endInclusive.setDate(endInclusive.getDate() - 1);
  return {
    from: localDateToYmd(arg.start),
    to: localDateToYmd(endInclusive),
  };
}

function holidaysToEvents(
  holidays: readonly CalendarHolidayDto[],
): EventInput[] {
  return holidays.map((holiday) => ({
    id: holiday.id,
    title: holiday.label,
    start: holiday.holidayDate,
    allDay: true,
    classNames: holiday.isWorkingOverride
      ? ["work-calendar-event-catchup"]
      : ["work-calendar-event-holiday"],
    extendedProps: { holiday },
  }));
}

export type WorkCalendarFullCalendarProps = {
  calendar: WorkCalendarDto;
  holidays: readonly CalendarHolidayDto[];
  holidaysLoading: boolean;
  canWrite: boolean;
  onVisibleRangeChange: (range: { from: string; to: string }) => void;
  onDayPress: (ymd: string, existing: CalendarHolidayDto | null) => void;
};

export function WorkCalendarFullCalendar({
  calendar,
  holidays,
  holidaysLoading,
  canWrite,
  onVisibleRangeChange,
  onDayPress,
}: WorkCalendarFullCalendarProps) {
  const holidayByDate = useMemo(() => {
    const map = new Map<string, CalendarHolidayDto>();
    for (const holiday of holidays) map.set(holiday.holidayDate, holiday);
    return map;
  }, [holidays]);

  const events = useMemo(() => holidaysToEvents(holidays), [holidays]);
  const workingDays = calendar.workingDays as readonly WeekdayCode[];
  return (
    <div
      className="work-calendar-fc relative min-h-[28rem] rounded-lg border border-border bg-card p-2 sm:p-3"
      aria-busy={holidaysLoading}
    >
      {holidaysLoading ? (
        <div
          className="pointer-events-none absolute inset-0 z-10 rounded-lg bg-background/40"
          role="status"
          aria-label={t("layout.loading")}
        />
      ) : null}
      <FullCalendar
        plugins={[dayGridPlugin, listPlugin, interactionPlugin]}
        locale={frLocale}
        firstDay={1}
        height="auto"
        initialView="dayGridMonth"
        headerToolbar={{
          left: "prev,next today",
          center: "title",
          right: "dayGridMonth,dayGridWeek,listMonth",
        }}
        buttonText={{
          today: t("schedules.detail.calendar.today"),
          month: t("schedules.detail.view.month"),
          week: t("schedules.detail.view.week"),
          list: t("schedules.detail.calendar.list"),
        }}
        events={events}
        dayMaxEvents={3}
        moreLinkClick="day"
        datesSet={(arg) => {
          onVisibleRangeChange(fullCalendarVisibleRange(arg));
        }}
        dayCellClassNames={(arg) => {
          const ymd = localDateToYmd(arg.date);
          const working = isWorkingCivilDate({
            date: ymd,
            workingDays,
            holiday: holidayByDate.get(ymd),
          });
          return working ? ["fc-day-working"] : ["fc-day-non-working"];
        }}
        dateClick={
          canWrite
            ? (info) => {
                const ymd = localDateToYmd(info.date);
                onDayPress(ymd, holidayByDate.get(ymd) ?? null);
              }
            : undefined
        }
        eventClick={(info: EventClickArg) => {
          const holiday = info.event.extendedProps.holiday as
            | CalendarHolidayDto
            | undefined;
          if (holiday) {
            onDayPress(holiday.holidayDate, holiday);
          }
        }}
        selectable={false}
        eventDisplay="block"
        navLinks
        nowIndicator
      />
    </div>
  );
}