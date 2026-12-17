"use client";

import { Combobox } from "@/components/ui/combobox";
import { DatePicker } from "@/components/ui/date-picker";
import { Label } from "@/components/ui/label";
import type { FilterOption } from "@/components/tables/ResponsiveTable";
import { cn } from "@/lib/utils";

export function isDateTableFilter(
  filter: FilterOption,
): filter is FilterOption & { kind: "date" } {
  return filter.kind === "date";
}

export function buildSelectFilterOptions(
  filter: FilterOption,
  locale: "fr" | "en",
): { label: string; value: string }[] {
  const defaultAllLabel = locale === "fr" ? "Tous" : "All";
  if (isDateTableFilter(filter) || !filter.values?.length) {
    return [{ value: "", label: defaultAllLabel }];
  }
  const allLabel = filter.allOptionLabel ?? defaultAllLabel;
  return [{ value: "", label: allLabel }, ...filter.values];
}

export function TableFilterField({
  filter,
  value,
  locale,
  onChange,
  fieldClassName,
  labelClassName,
  comboboxClassName,
  datePickerClassName,
}: {
  filter: FilterOption;
  value: string;
  locale: "fr" | "en";
  onChange: (value: string) => void;
  fieldClassName?: string;
  labelClassName?: string;
  comboboxClassName?: string;
  datePickerClassName?: string;
}) {
  const label = filter.label ?? filter.key;
  const filterPlaceholder =
    locale === "fr" ? `Filtrer par ${label}` : `Filter by ${label}`;

  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-1.5", fieldClassName)}>
      <Label className={cn("font-medium text-muted-foreground", labelClassName)}>
        {label}
      </Label>
      {isDateTableFilter(filter) ? (
        <DatePicker
          id={`table-filter-${filter.key}`}
          value={value}
          locale={locale}
          className={cn("w-full", datePickerClassName)}
          placeholder={filterPlaceholder}
          onChange={onChange}
        />
      ) : (
        <Combobox
          value={value}
          className={cn("w-full font-normal", comboboxClassName)}
          onChange={onChange}
          options={buildSelectFilterOptions(filter, locale)}
          placeholder={filterPlaceholder}
        />
      )}
    </div>
  );
}