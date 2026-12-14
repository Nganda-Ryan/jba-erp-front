import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CalendarHolidayDto,
  CalendarHolidayListDto,
  CalendarHolidayListQueryDto,
  CreateCalendarHolidayBodyDto,
  CreateWorkCalendarBodyDto,
  PatchCalendarHolidayBodyDto,
  PatchWorkCalendarBodyDto,
  WorkCalendarDto,
} from "@/types/dto/organization/work-calendars.dto";

const HOLIDAY_PAGE_LIMIT = 100;

export async function getWorkCalendars(): Promise<WorkCalendarDto[]> {
  const { data } = await apiPrivate.get<WorkCalendarDto[]>(
    "api/v1/work-calendars",
  );
  return Array.isArray(data) ? data : [];
}

export async function getWorkCalendar(id: string): Promise<WorkCalendarDto> {
  const { data } = await apiPrivate.get<WorkCalendarDto>(
    `api/v1/work-calendars/${id}`,
  );
  return data;
}

export async function postWorkCalendar(
  body: CreateWorkCalendarBodyDto,
): Promise<WorkCalendarDto> {
  const { data } = await apiPrivate.post<WorkCalendarDto>(
    "api/v1/work-calendars",
    body,
  );
  return data;
}

export async function patchWorkCalendar(
  id: string,
  body: PatchWorkCalendarBodyDto,
): Promise<WorkCalendarDto> {
  const { data } = await apiPrivate.patch<WorkCalendarDto>(
    `api/v1/work-calendars/${id}`,
    body,
  );
  return data;
}

export async function deleteWorkCalendar(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/work-calendars/${id}`,
  );
  return data ?? { id };
}

function holidayListParams(
  query: CalendarHolidayListQueryDto,
): Record<string, string | number> {
  const params: Record<string, string | number> = {
    page: query.page ?? 1,
    limit: query.limit ?? 20,
    order: query.order ?? "ASC",
  };
  if (query.year !== undefined) params.year = query.year;
  if (query.from) params.from = query.from;
  if (query.to) params.to = query.to;
  if (query.label) params.label = query.label;
  if (query.isWorkingOverride !== undefined) {
    params.isWorkingOverride = query.isWorkingOverride ? "true" : "false";
  }
  return params;
}

export async function getCalendarHolidaysPage(
  calendarId: string,
  query: CalendarHolidayListQueryDto,
): Promise<CalendarHolidayListDto> {
  const { data } = await apiPrivate.get<CalendarHolidayListDto>(
    `api/v1/work-calendars/${calendarId}/holidays`,
    {
      params: holidayListParams({
        ...query,
        limit: query.limit ?? 20,
      }),
    },
  );
  const items = Array.isArray(data?.items) ? data.items : [];
  const meta = data?.meta ?? {
    page: 1,
    limit: HOLIDAY_PAGE_LIMIT,
    total: items.length,
    totalPages: 1,
    hasNextPage: false,
    hasPreviousPage: false,
  };
  return { items, meta };
}

export async function getCalendarHolidaysAll(
  calendarId: string,
  query: Omit<CalendarHolidayListQueryDto, "page">,
): Promise<CalendarHolidayDto[]> {
  const items: CalendarHolidayDto[] = [];
  let page = 1;
  let totalPages = 1;
  do {
    const res = await getCalendarHolidaysPage(calendarId, { ...query, page });
    items.push(...res.items);
    totalPages = res.meta.totalPages;
    page += 1;
  } while (page <= totalPages);
  return items;
}

export async function postCalendarHoliday(
  calendarId: string,
  body: CreateCalendarHolidayBodyDto,
): Promise<CalendarHolidayDto> {
  const { data } = await apiPrivate.post<CalendarHolidayDto>(
    `api/v1/work-calendars/${calendarId}/holidays`,
    body,
  );
  return data;
}

export async function patchCalendarHoliday(
  id: string,
  body: PatchCalendarHolidayBodyDto,
): Promise<CalendarHolidayDto> {
  const { data } = await apiPrivate.patch<CalendarHolidayDto>(
    `api/v1/holidays/${id}`,
    body,
  );
  return data;
}

export async function deleteCalendarHoliday(
  id: string,
): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/holidays/${id}`,
  );
  return data ?? { id };
}

export const workCalendarsService = {
  findAll: getWorkCalendars,
  findOne: getWorkCalendar,
  create: postWorkCalendar,
  update: patchWorkCalendar,
  remove: deleteWorkCalendar,
  holidaysPage: getCalendarHolidaysPage,
  holidaysAll: getCalendarHolidaysAll,
  createHoliday: postCalendarHoliday,
  updateHoliday: patchCalendarHoliday,
  removeHoliday: deleteCalendarHoliday,
};
