"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";
import {
  addBusinessDays,
  parseBusinessDateParts,
} from "@/lib/time/business-date";
import { formatBusinessDate, formatPeriod } from "@/lib/time/format";
import { weekRange, weekStart } from "@/lib/time/week";
import type { CalendarHolidayDto } from "@/types/dto/organization/work-calendars.dto";

export type CalendarPeriodMode = "week" | "month" | "quarter" | "year";

const MONTH_LABELS = [
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
] as const;

const MONTH_SHORT = [
  "Janv.",
  "Févr.",
  "Mars",
  "Avr.",
  "Mai",
  "Juin",
  "Juil.",
  "Août",
  "Sept.",
  "Oct.",
  "Nov.",
  "Déc.",
] as const;

const WEEKDAY_HEADERS = ["L", "M", "M", "J", "V", "S", "D"] as const;
const WEEKDAY_FULL = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche",
] as const;

const MODE_OPTIONS: { id: CalendarPeriodMode; labelKey: string }[] = [
  { id: "week", labelKey: "schedules.detail.view.week" },
  { id: "month", labelKey: "schedules.detail.view.month" },
  { id: "quarter", labelKey: "schedules.detail.view.quarter" },
  { id: "year", labelKey: "schedules.detail.view.year" },
];

function padYmd(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function daysInMonth(year: number, monthIndex: number): number {
  return new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
}

function mondayBasedWeekday(
  year: number,
  monthIndex: number,
  day: number,
): number {
  const js = new Date(Date.UTC(year, monthIndex, day)).getUTCDay();
  return js === 0 ? 6 : js - 1;
}

function shiftMonths(ymd: string, delta: number): string {
  const parts = parseBusinessDateParts(ymd);
  if (!parts) return ymd;
  const next = new Date(Date.UTC(parts.year, parts.month - 1 + delta, 1));
  const lastDay = daysInMonth(next.getUTCFullYear(), next.getUTCMonth());
  const day = Math.min(parts.day, lastDay);
  return padYmd(next.getUTCFullYear(), next.getUTCMonth() + 1, day);
}

function monthCells(year: number, monthIndex: number) {
  const count = daysInMonth(year, monthIndex);
  const offset = mondayBasedWeekday(year, monthIndex, 1);
  const cells: Array<{ day: number | null; ymd: string | null }> = [];
  for (let i = 0; i < offset; i += 1) cells.push({ day: null, ymd: null });
  for (let day = 1; day <= count; day += 1) {
    cells.push({ day, ymd: padYmd(year, monthIndex + 1, day) });
  }
  return cells;
}

function DayCell({
  ymd,
  day,
  exception,
  size = "sm",
  showLabel = false,
  onDayClick,
}: {
  ymd: string;
  day: number;
  exception?: CalendarHolidayDto;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  onDayClick: (ymd: string) => void;
}) {
  const isCatchup = exception?.isWorkingOverride === true;
  const isHoliday = exception && !exception.isWorkingOverride;
  const sizeClass =
    size === "lg"
      ? "min-h-20 w-full flex-col items-start justify-start gap-1 rounded-lg p-2 text-sm"
      : size === "md"
        ? "size-9 text-sm"
        : "size-6 text-[11px]";

  const button = (
    <button
      type="button"
      className={cn(
        "inline-flex items-center justify-center rounded transition-colors",
        "hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-jba-orange/50",
        sizeClass,
        isHoliday &&
          "bg-red-100 font-semibold text-red-800 dark:bg-red-950 dark:text-red-300",
        isCatchup &&
          "bg-sky-100 font-semibold text-sky-900 ring-1 ring-sky-300 dark:bg-sky-950 dark:text-sky-200 dark:ring-sky-700",
      )}
      onClick={() => onDayClick(ymd)}
    >
      <span>{day}</span>
      {showLabel && exception ? (
        <span className="line-clamp-2 w-full text-left text-[10px] font-normal leading-tight opacity-90">
          {exception.label}
        </span>
      ) : null}
    </button>
  );

  if (!exception || showLabel) return button;

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent className="max-w-[14rem] space-y-0.5">
        <p className="font-medium">{exception.label}</p>
        <p className="text-xs opacity-90">
          {isCatchup
            ? t("schedules.detail.type.catchup")
            : t("schedules.detail.type.holiday")}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

function MonthGrid({
  year,
  monthIndex,
  byDate,
  compact,
  onDayClick,
}: {
  year: number;
  monthIndex: number;
  byDate: Map<string, CalendarHolidayDto>;
  compact?: boolean;
  onDayClick: (ymd: string) => void;
}) {
  const cells = monthCells(year, monthIndex);
  return (
    <section
      className={cn(
        "rounded-md border border-border/80 bg-background",
        compact ? "p-2" : "p-3",
      )}
    >
      <h3
        className={cn(
          "mb-1 font-semibold tracking-wide",
          compact ? "text-xs" : "text-sm",
        )}
      >
        {compact ? MONTH_SHORT[monthIndex] : MONTH_LABELS[monthIndex]}
      </h3>
      <div className="grid grid-cols-7 gap-px text-center text-[9px] text-muted-foreground">
        {WEEKDAY_HEADERS.map((weekday, index) => (
          <span key={`${weekday}-${index}`} className="py-0.5">
            {weekday}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px">
        {cells.map((cell, index) => {
          if (!cell.ymd || cell.day === null) {
            return (
              <span
                key={`empty-${index}`}
                className={compact ? "size-6" : "size-9"}
              />
            );
          }
          return (
            <DayCell
              key={cell.ymd}
              ymd={cell.ymd}
              day={cell.day}
              exception={byDate.get(cell.ymd)}
              size={compact ? "sm" : "md"}
              onDayClick={onDayClick}
            />
          );
        })}
      </div>
    </section>
  );
}

function periodTitle(mode: CalendarPeriodMode, anchor: string): string {
  const parts = parseBusinessDateParts(anchor);
  if (!parts) return anchor;

  if (mode === "week") {
    const range = weekRange(anchor);
    return formatPeriod(range.start, range.end);
  }
  if (mode === "month") {
    return `${MONTH_LABELS[parts.month - 1]} ${parts.year}`;
  }
  if (mode === "quarter") {
    const startMonth = parts.month - 1;
    const endAnchor = shiftMonths(padYmd(parts.year, parts.month, 1), 2);
    const endParts = parseBusinessDateParts(endAnchor)!;
    return `${MONTH_SHORT[startMonth]} – ${MONTH_SHORT[endParts.month - 1]} ${parts.year}`;
  }
  return String(parts.year);
}

function shiftAnchor(
  mode: CalendarPeriodMode,
  anchor: string,
  direction: -1 | 1,
): string {
  if (mode === "week") return addBusinessDays(anchor, direction * 7);
  if (mode === "month") return shiftMonths(anchor, direction);
  if (mode === "quarter") return shiftMonths(anchor, direction * 3);
  const parts = parseBusinessDateParts(anchor);
  if (!parts) return anchor;
  return padYmd(parts.year + direction, 1, 1);
}

export function WorkCalendarPeriodView({
  mode,
  onModeChange,
  anchor,
  onAnchorChange,
  holidays,
  onDayClick,
}: {
  mode: CalendarPeriodMode;
  onModeChange: (mode: CalendarPeriodMode) => void;
  anchor: string;
  onAnchorChange: (ymd: string) => void;
  holidays: readonly CalendarHolidayDto[];
  onDayClick: (ymd: string) => void;
}) {
  const byDate = new Map(
    holidays.map((holiday) => [holiday.holidayDate, holiday] as const),
  );
  const parts = parseBusinessDateParts(anchor) ?? {
    year: new Date().getFullYear(),
    month: 1,
    day: 1,
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="inline-flex rounded-lg bg-muted p-[3px]"
          role="tablist"
          aria-label="Période calendrier"
        >
          {MODE_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              role="tab"
              aria-selected={mode === option.id}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                mode === option.id
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
              onClick={() => onModeChange(option.id)}
            >
              {t(option.labelKey)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Période précédente"
            onClick={() => onAnchorChange(shiftAnchor(mode, anchor, -1))}
          >
            <ChevronLeft size={16} aria-hidden />
          </Button>
          <p className="min-w-[10rem] text-center text-sm font-medium">
            {periodTitle(mode, anchor)}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label="Période suivante"
            onClick={() => onAnchorChange(shiftAnchor(mode, anchor, 1))}
          >
            <ChevronRight size={16} aria-hidden />
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-sm bg-red-100 ring-1 ring-red-300 dark:bg-red-950 dark:ring-red-700"
            aria-hidden
          />
          {t("schedules.detail.type.holiday")}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-sm bg-sky-100 ring-1 ring-sky-300 dark:bg-sky-950 dark:ring-sky-700"
            aria-hidden
          />
          {t("schedules.detail.type.catchup")}
        </span>
      </div>

      {mode === "week" ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 7 }, (_, index) => {
            const ymd = addBusinessDays(weekStart(anchor), index);
            const dayParts = parseBusinessDateParts(ymd)!;
            const exception = byDate.get(ymd);
            return (
              <div
                key={ymd}
                className="rounded-lg border border-border/80 bg-background p-1"
              >
                <p className="px-2 pt-1.5 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {WEEKDAY_FULL[index]}
                </p>
                <DayCell
                  ymd={ymd}
                  day={dayParts.day}
                  exception={exception}
                  size="lg"
                  showLabel
                  onDayClick={onDayClick}
                />
                {!exception ? (
                  <p className="px-2 pb-2 text-[10px] text-muted-foreground">
                    {formatBusinessDate(ymd)}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : null}

      {mode === "month" ? (
        <MonthGrid
          year={parts.year}
          monthIndex={parts.month - 1}
          byDate={byDate}
          onDayClick={onDayClick}
        />
      ) : null}

      {mode === "quarter" ? (
        <div className="grid gap-2 sm:grid-cols-3">
          {[0, 1, 2].map((offset) => {
            const monthAnchor = shiftMonths(
              padYmd(parts.year, parts.month, 1),
              offset,
            );
            const monthParts = parseBusinessDateParts(monthAnchor)!;
            return (
              <MonthGrid
                key={monthAnchor}
                year={monthParts.year}
                monthIndex={monthParts.month - 1}
                byDate={byDate}
                compact
                onDayClick={onDayClick}
              />
            );
          })}
        </div>
      ) : null}

      {mode === "year" ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
          {MONTH_SHORT.map((label, monthIndex) => (
            <MonthGrid
              key={label}
              year={parts.year}
              monthIndex={monthIndex}
              byDate={byDate}
              compact
              onDayClick={onDayClick}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function todayBusinessDate(): string {
  const now = new Date();
  return padYmd(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
