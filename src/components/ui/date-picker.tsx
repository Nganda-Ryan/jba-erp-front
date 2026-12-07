"use client";

import { useState } from "react";
import { format, isSameDay, startOfDay } from "date-fns";
import { enUS, fr } from "date-fns/locale";
import { CalendarIcon, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn, parseIsoDate, toIsoDateString } from "@/lib/utils";

const DROPDOWN_YEARS_PAST = 100;
const DROPDOWN_YEARS_FUTURE = 20;

function defaultDropdownStartMonth() {
  const year = new Date().getFullYear() - DROPDOWN_YEARS_PAST;
  return new Date(year, 0, 1);
}

function defaultDropdownEndMonth() {
  const year = new Date().getFullYear() + DROPDOWN_YEARS_FUTURE;
  return new Date(year, 11, 31);
}

export interface DatePickerProps {
  id?: string;
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  locale?: "fr" | "en";
  clearable?: boolean;
  startMonth?: Date;
  endMonth?: Date;
  minDate?: Date;
  maxDate?: Date;
  isDateDisabled?: (date: Date) => boolean;
}

export function DatePicker({
  id,
  value = "",
  onChange,
  placeholder,
  disabled = false,
  className,
  locale = "fr",
  clearable = true,
  startMonth = defaultDropdownStartMonth(),
  endMonth = defaultDropdownEndMonth(),
  minDate,
  maxDate,
  isDateDisabled,
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseIsoDate(value);
  const dateLocale = locale === "fr" ? fr : enUS;
  const resolvedPlaceholder =
    placeholder ??
    (locale === "fr" ? "Sélectionner une date" : "Pick a date");
  const initialMonth = selected ?? minDate;
  const [month, setMonth] = useState<Date | undefined>(initialMonth);

  const minDay = minDate ? startOfDay(minDate) : undefined;
  const maxDay = maxDate ? startOfDay(maxDate) : undefined;
  const isDayDisabled = (date: Date) => {
    if (selected && isSameDay(date, selected)) return false;
    const day = startOfDay(date);
    if (minDay && day < minDay) return true;
    if (maxDay && day > maxDay) return true;
    return isDateDisabled?.(date) ?? false;
  };

  return (
    <div className="relative flex w-full items-center gap-1">
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (next) {
            setMonth(selected ?? minDate ?? new Date());
          }
        }}
      >
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "inline-flex h-9 w-full items-center justify-start gap-2 rounded-lg px-2.5 text-left text-sm font-normal",
              !selected && "text-muted-foreground",
              clearable && selected ? "pr-9" : "",
              className,
            )}
          >
            <CalendarIcon className="size-4 shrink-0 opacity-60" aria-hidden />
            {selected ? (
              <span className="truncate">
                {format(selected, "PPP", { locale: dateLocale })}
              </span>
            ) : (
              <span className="truncate">{resolvedPlaceholder}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            captionLayout="dropdown"
            startMonth={startMonth}
            endMonth={endMonth}
            month={month}
            onMonthChange={setMonth}
            selected={selected}
            disabled={
              minDay || maxDay || isDateDisabled ? isDayDisabled : undefined
            }
            onSelect={(date) => {
              onChange?.(toIsoDateString(date));
              setOpen(false);
            }}
            autoFocus
          />
        </PopoverContent>
      </Popover>
      {clearable && selected && !disabled ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-1/2 right-0 size-8 -translate-y-1/2 shrink-0"
          aria-label={locale === "fr" ? "Effacer la date" : "Clear date"}
          onClick={() => onChange?.("")}
        >
          <X className="size-3.5" aria-hidden />
        </Button>
      ) : null}
    </div>
  );
}