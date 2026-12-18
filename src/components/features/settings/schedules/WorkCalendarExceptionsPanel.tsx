"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";

import {
  ResponsiveTable,
  type FilterOption,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCalendarHolidaysPage } from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { formatShortDate } from "@/lib/utils";
import type {
  CalendarHolidayDto,
  CalendarHolidayListQueryDto,
} from "@/types/dto/organization/work-calendars.dto";

function HolidayTypeBadge({ row }: { row: CalendarHolidayDto }) {
  if (row.isWorkingOverride) {
    return (
      <Badge
        variant="outline"
        className="border-violet-200 bg-violet-100 text-violet-900 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-100"
      >
        {t("schedules.detail.type.catchup")}
      </Badge>
    );
  }
  return (
    <Badge
      variant="outline"
      className="border-orange-200 bg-orange-100 text-orange-900 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-100"
    >
      {t("schedules.detail.type.holiday")}
    </Badge>
  );
}

function buildListQuery(input: {
  page: number;
  pageSize: number;
  search: string;
  typeFilter: string;
  dateFrom: string;
  dateTo: string;
  defaultYear: number;
}): CalendarHolidayListQueryDto {
  const query: CalendarHolidayListQueryDto = {
    page: input.page,
    limit: input.pageSize,
    order: "ASC",
  };
  const label = input.search.trim();
  if (label.length > 0) query.label = label;
  if (input.typeFilter === "holiday") query.isWorkingOverride = false;
  if (input.typeFilter === "catchup") query.isWorkingOverride = true;
  if (input.dateFrom && input.dateTo) {
    query.from = input.dateFrom;
    query.to = input.dateTo;
  } else {
    query.year = input.defaultYear;
  }
  return query;
}

export function WorkCalendarExceptionsPanel({
  calendarId,
  defaultYear,
  canWrite,
  onAdd,
  onEdit,
  onDelete,
}: {
  calendarId: string;
  defaultYear: number;
  canWrite: boolean;
  onAdd: () => void;
  onEdit: (holiday: CalendarHolidayDto) => void;
  onDelete: (holiday: CalendarHolidayDto) => void;
}) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const listQuery = useMemo(
    () =>
      buildListQuery({
        page,
        pageSize,
        search,
        typeFilter,
        dateFrom,
        dateTo,
        defaultYear,
      }),
    [page, pageSize, search, typeFilter, dateFrom, dateTo, defaultYear],
  );

  const holidaysQuery = useCalendarHolidaysPage(calendarId, listQuery, true);
  const pageData =
    holidaysQuery.data?.error || !holidaysQuery.data?.data
      ? null
      : holidaysQuery.data.data;

  const listError =
    holidaysQuery.data?.error === true
      ? getApiErrorMessage(
          holidaysQuery.data,
          t("schedules.detail.holidaysLoadError"),
        )
      : holidaysQuery.isError
        ? t("schedules.detail.holidaysLoadError")
        : null;

  const filters = useMemo<FilterOption[]>(
    () => [
      {
        key: "type",
        label: t("schedules.detail.col.type"),
        allOptionLabel: t("schedules.detail.exceptions.typeAll"),
        values: [
          { label: t("schedules.detail.type.holiday"), value: "holiday" },
          { label: t("schedules.detail.type.catchup"), value: "catchup" },
        ],
      },
      {
        key: "from",
        kind: "date",
        label: t("schedules.detail.exceptions.dateFrom"),
      },
      {
        key: "to",
        kind: "date",
        label: t("schedules.detail.exceptions.dateTo"),
      },
    ],
    [],
  );

  const columns = useMemo<TableColumn<CalendarHolidayDto>[]>(
    () => [
      {
        key: "holidayDate",
        label: t("schedules.detail.col.date"),
        priority: "high",
        render: (_value, row) => formatShortDate(row.holidayDate),
      },
      {
        key: "label",
        label: t("schedules.detail.col.label"),
        priority: "high",
      },
      {
        key: "isWorkingOverride",
        label: t("schedules.detail.col.type"),
        priority: "medium",
        render: (_value, row) => <HolidayTypeBadge row={row} />,
      },
      {
        key: "id",
        label: t("schedules.detail.col.actions"),
        priority: "high",
        render: (_value, row) => (
          <div
            className="flex justify-end gap-0.5"
            onClick={(event) => event.stopPropagation()}
          >
            {canWrite ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8 text-muted-foreground"
                    aria-label={t("schedules.detail.col.actions")}
                  >
                    <MoreHorizontal size={16} aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onSelect={() => onEdit(row)}>
                    <Pencil className="text-muted-foreground" aria-hidden />
                    {t("schedules.holiday.edit")}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    variant="destructive"
                    onSelect={() => onDelete(row)}
                  >
                    <Trash2 className="text-destructive" aria-hidden />
                    {t("schedules.holiday.delete")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </div>
        ),
      },
    ],
    [canWrite, onDelete, onEdit],
  );

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={pageData?.items ?? []}
        keyField="id"
        isLoading={holidaysQuery.isPending}
        showSearch
        searchPlaceholder={t("schedules.detail.exceptions.searchPlaceholder")}
        filters={filters}
        headerActions={
          canWrite ? (
            <Button type="button" onClick={onAdd}>
              <Plus size={16} aria-hidden />
              {t("schedules.detail.addHoliday")}
            </Button>
          ) : null
        }
        onRowClick={canWrite ? onEdit : undefined}
        pagination={{
          totalItems: pageData?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
          onSearchChange: (term) => {
            setSearch(term);
            setPage(1);
          },
          onFilterChange: (filtersState) => {
            const nextType = filtersState.type ?? "";
            const nextFrom = filtersState.from ?? "";
            const nextTo = filtersState.to ?? "";
            setTypeFilter(nextType);
            setDateFrom(nextFrom);
            setDateTo(nextTo);
            setPage(1);
          },
        }}
      />
    </>
  );
}