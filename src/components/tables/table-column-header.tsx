"use client";

import { ArrowDown, ArrowUp, ArrowUpDown, ListFilter } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export function TableColumnHeader({
  label,
  labelClassName,
  locale = "fr",
  sortable = false,
  sortActive = false,
  sortOrder = "ASC",
  onSort,
  filterValues,
  filterValue = "",
  onFilterChange,
}: {
  label: string;
  labelClassName?: string;
  locale?: "fr" | "en";
  sortable?: boolean;
  sortActive?: boolean;
  sortOrder?: "ASC" | "DESC";
  onSort?: () => void;
  filterValues?: { label: string; value: string }[];
  filterValue?: string;
  onFilterChange?: (value: string) => void;
}) {
  const hasFilter = Boolean(filterValues?.length);
  const filterActive = Boolean(filterValue);
  const allLabel = locale === "fr" ? "Tous" : "All";
  const sortLabel =
    locale === "fr"
      ? sortActive
        ? `Trier ${label}, actuellement ${sortOrder === "ASC" ? "croissant" : "décroissant"}`
        : `Trier par ${label}`
      : sortActive
        ? `Sort ${label}, currently ${sortOrder === "ASC" ? "ascending" : "descending"}`
        : `Sort by ${label}`;

  const SortIcon = !sortActive
    ? ArrowUpDown
    : sortOrder === "ASC"
      ? ArrowUp
      : ArrowDown;

  return (
    <div className="flex min-w-0 items-center gap-0.5">
      {sortable && onSort ? (
        <button
          type="button"
          className={cn(
            "inline-flex min-h-8 max-w-full items-center gap-1 rounded-md px-1 text-left text-xs font-semibold tracking-wide uppercase",
            labelClassName,
            "text-muted-foreground hover:bg-muted hover:text-foreground",
            "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            sortActive && "text-foreground",
          )}
          aria-label={sortLabel}
          onClick={onSort}
        >
          <span className="truncate">{label}</span>
          <SortIcon className="size-3.5 shrink-0" aria-hidden />
        </button>
      ) : (
        <span
          className={cn(
            "truncate px-1 text-xs font-semibold tracking-wide text-muted-foreground uppercase",
            labelClassName,
          )}
        >
          {label}
        </span>
      )}

      {hasFilter && onFilterChange ? (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={cn(
                "size-8 shrink-0 text-muted-foreground",
                filterActive && "text-primary",
              )}
              aria-label={
                locale === "fr" ? `Filtrer ${label}` : `Filter ${label}`
              }
              aria-pressed={filterActive}
            >
              <ListFilter className="size-3.5" />
            </Button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-44 p-1">
            <ul className="flex flex-col">
              <li>
                <button
                  type="button"
                  className={cn(
                    "flex min-h-9 w-full items-center rounded-md px-2 text-left text-sm hover:bg-muted",
                    !filterValue && "font-medium text-foreground",
                  )}
                  onClick={() => onFilterChange("")}
                >
                  {allLabel}
                </button>
              </li>
              {filterValues?.map((option) => (
                <li key={option.value}>
                  <button
                    type="button"
                    className={cn(
                      "flex min-h-9 w-full items-center rounded-md px-2 text-left text-sm hover:bg-muted",
                      filterValue === option.value &&
                        "font-medium text-foreground",
                    )}
                    onClick={() => onFilterChange(option.value)}
                  >
                    {option.label}
                  </button>
                </li>
              ))}
            </ul>
          </PopoverContent>
        </Popover>
      ) : null}
    </div>
  );
}
