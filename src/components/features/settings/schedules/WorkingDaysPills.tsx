"use client";

import { cn } from "@/lib/utils";
import { t } from "@/i18n/t";
import {
  WEEKDAY_ORDER,
  type WeekdayCode,
} from "@/types/dto/organization/work-calendars.dto";

export function WorkingDaysPills({
  days,
  interactive = false,
  value,
  onChange,
}: {
  days?: readonly WeekdayCode[];
  interactive?: boolean;
  value?: readonly WeekdayCode[];
  onChange?: (next: WeekdayCode[]) => void;
}) {
  const selected = new Set(interactive ? (value ?? []) : (days ?? []));

  return (
    <div className="flex flex-wrap gap-1">
      {WEEKDAY_ORDER.map((day) => {
        const active = selected.has(day);
        const label = t(`schedules.day.${day}`);
        const full = t(`schedules.day.${day}.full`);
        if (!interactive) {
          return (
            <span
              key={day}
              title={full}
              className={cn(
                "inline-flex size-7 items-center justify-center rounded-md text-xs font-medium",
                active
                  ? "bg-primary/15 text-foreground"
                  : "bg-muted text-muted-foreground/50",
              )}
            >
              {label}
            </span>
          );
        }
        return (
          <button
            key={day}
            type="button"
            title={full}
            aria-pressed={active}
            className={cn(
              "inline-flex size-8 items-center justify-center rounded-md border text-xs font-medium",
              active
                ? "border-primary bg-primary/15 text-foreground"
                : "border-border bg-background text-muted-foreground",
            )}
            onClick={() => {
              if (!onChange) return;
              const next = WEEKDAY_ORDER.filter((item) =>
                item === day ? !active : selected.has(item),
              );
              onChange(next);
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
