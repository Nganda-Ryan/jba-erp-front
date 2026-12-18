"use client";

import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";
import {
  compareBusinessDates,
  parseBusinessDateParts,
} from "@/lib/time/business-date";
import type { CalendarHolidayDto } from "@/types/dto/organization/work-calendars.dto";

const MONTH_SHORT = [
  "janv.",
  "févr.",
  "mars",
  "avr.",
  "mai",
  "juin",
  "juil.",
  "août",
  "sept.",
  "oct.",
  "nov.",
  "déc.",
] as const;

function formatShortDate(ymd: string): string {
  const parts = parseBusinessDateParts(ymd);
  if (!parts) return ymd;
  return `${parts.day} ${MONTH_SHORT[parts.month - 1]}`;
}

function ExceptionChip({
  holiday,
  kind,
  canWrite,
  onEdit,
  onDelete,
}: {
  holiday: CalendarHolidayDto;
  kind: "holiday" | "catchup";
  canWrite: boolean;
  onEdit: (holiday: CalendarHolidayDto) => void;
  onDelete: (holiday: CalendarHolidayDto) => void;
}) {
  const isCatchup = kind === "catchup";

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <article
          className={cn(
            "group relative flex items-center gap-2 rounded-lg border px-2 py-1.5 transition-colors",
            isCatchup
              ? "border-violet-200 bg-violet-50/80 hover:bg-violet-100/80 dark:border-violet-900 dark:bg-violet-950/40 dark:hover:bg-violet-950/70"
              : "border-orange-200 bg-orange-50/80 hover:bg-orange-100/80 dark:border-orange-900/80 dark:bg-orange-950/40 dark:hover:bg-orange-950/70",
          )}
        >
          <span
            className={cn(
              "inline-flex min-w-11 shrink-0 flex-col items-center rounded-md px-1.5 py-0.5 text-center",
              isCatchup
                ? "bg-violet-100 text-violet-900 dark:bg-violet-900 dark:text-violet-100"
                : "bg-orange-100 text-orange-900 dark:bg-orange-900 dark:text-orange-100",
            )}
          >
            <span className="text-sm font-semibold leading-none">
              {parseBusinessDateParts(holiday.holidayDate)?.day ?? "?"}
            </span>
            <span className="text-[9px] capitalize leading-tight text-muted-foreground">
              {formatShortDate(holiday.holidayDate).split(" ").slice(1).join(" ")}
            </span>
          </span>

          <span className="min-w-0 flex-1 truncate text-xs font-medium">
            {holiday.label}
          </span>

          {canWrite ? (
            <span
              className={cn(
                "flex shrink-0 items-center gap-0.5",
                "opacity-100 transition-opacity md:opacity-0 md:group-focus-within:opacity-100 md:group-hover:opacity-100",
              )}
            >
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-6 text-muted-foreground hover:text-foreground"
                aria-label={t("schedules.holiday.edit")}
                onClick={() => onEdit(holiday)}
              >
                <Pencil size={12} aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-6 text-destructive hover:bg-destructive/10 hover:text-destructive"
                aria-label={t("schedules.holiday.delete")}
                onClick={() => onDelete(holiday)}
              >
                <Trash2 size={12} aria-hidden />
              </Button>
            </span>
          ) : null}
        </article>
      </TooltipTrigger>
      <TooltipContent className="max-w-[16rem] space-y-0.5">
        <p className="font-medium">{holiday.label}</p>
        <p className="text-xs opacity-90">
          {formatShortDate(holiday.holidayDate)}
          {" · "}
          {isCatchup
            ? t("schedules.detail.type.catchup")
            : t("schedules.detail.type.holiday")}
        </p>
      </TooltipContent>
    </Tooltip>
  );
}

function TypeSection({
  title,
  kind,
  items,
  emptyLabel,
  canWrite,
  onEdit,
  onDelete,
}: {
  title: string;
  kind: "holiday" | "catchup";
  items: CalendarHolidayDto[];
  emptyLabel: string;
  canWrite: boolean;
  onEdit: (holiday: CalendarHolidayDto) => void;
  onDelete: (holiday: CalendarHolidayDto) => void;
}) {
  const isCatchup = kind === "catchup";

  return (
    <section className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 px-0.5">
        <h3 className="text-xs font-semibold tracking-wide uppercase text-muted-foreground">
          {title}
        </h3>
        <span
          className={cn(
            "rounded-full px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
            isCatchup
              ? "bg-violet-100 text-violet-800 dark:bg-violet-900 dark:text-violet-200"
              : "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200",
          )}
        >
          {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-2 py-3 text-center text-[11px] text-muted-foreground">
          {emptyLabel}
        </p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {items.map((holiday) => (
            <ExceptionChip
              key={holiday.id}
              holiday={holiday}
              kind={kind}
              canWrite={canWrite}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function HolidayExceptionCards({
  holidays,
  isLoading,
  error,
  canWrite,
  onEdit,
  onDelete,
}: {
  holidays: readonly CalendarHolidayDto[];
  isLoading?: boolean;
  error?: string | null;
  canWrite: boolean;
  onEdit: (holiday: CalendarHolidayDto) => void;
  onDelete: (holiday: CalendarHolidayDto) => void;
}) {
  const sorted = [...holidays].sort((a, b) =>
    compareBusinessDates(a.holidayDate, b.holidayDate),
  );
  const feries = sorted.filter((item) => !item.isWorkingOverride);
  const catchups = sorted.filter((item) => item.isWorkingOverride);

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="h-9 animate-pulse rounded-lg bg-muted/60"
          />
        ))}
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>;
  }

  if (holidays.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-border px-2 py-6 text-center text-xs text-muted-foreground">
        {t("schedules.detail.holidaysEmpty")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <TypeSection
        title={t("schedules.detail.type.holiday")}
        kind="holiday"
        items={feries}
        emptyLabel={t("schedules.detail.holidaysEmptyFeries")}
        canWrite={canWrite}
        onEdit={onEdit}
        onDelete={onDelete}
      />
      <TypeSection
        title={t("schedules.detail.type.catchup")}
        kind="catchup"
        items={catchups}
        emptyLabel={t("schedules.detail.holidaysEmptyCatchup")}
        canWrite={canWrite}
        onEdit={onEdit}
        onDelete={onDelete}
      />
    </div>
  );
}
