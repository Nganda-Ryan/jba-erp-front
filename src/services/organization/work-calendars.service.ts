import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CalendarHolidayDto,
  CreateCalendarHolidayBodyDto,
  CreateWorkCalendarBodyDto,
  PatchCalendarHolidayBodyDto,
  PatchWorkCalendarBodyDto,
  WorkCalendarDto,
} from "@/types/dto/organization/work-calendars.dto";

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

export async function getCalendarHolidays(
  calendarId: string,
  year: number,
): Promise<CalendarHolidayDto[]> {
  const { data } = await apiPrivate.get<CalendarHolidayDto[]>(
    `api/v1/work-calendars/${calendarId}/holidays`,
    { params: { year } },
  );
  return Array.isArray(data) ? data : [];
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
  holidays: getCalendarHolidays,
  createHoliday: postCalendarHoliday,
  updateHoliday: patchCalendarHoliday,
  removeHoliday: deleteCalendarHoliday,
};
