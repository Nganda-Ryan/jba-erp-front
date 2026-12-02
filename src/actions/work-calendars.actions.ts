"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  deleteCalendarHoliday,
  deleteWorkCalendar,
  getCalendarHolidays,
  getWorkCalendar,
  getWorkCalendars,
  patchCalendarHoliday,
  patchWorkCalendar,
  postCalendarHoliday,
  postWorkCalendar,
} from "@/services/organization/work-calendars.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CalendarHolidayDto,
  CreateCalendarHolidayBodyDto,
  CreateWorkCalendarBodyDto,
  PatchCalendarHolidayBodyDto,
  PatchWorkCalendarBodyDto,
  WorkCalendarDto,
} from "@/types/dto/organization/work-calendars.dto";

export async function findAllWorkCalendarsAction(): Promise<
  ApiResponse<WorkCalendarDto[]>
> {
  return handleApi(() => getWorkCalendars());
}

export async function findOneWorkCalendarAction(
  id: string,
): Promise<ApiResponse<WorkCalendarDto>> {
  return handleApi(() => getWorkCalendar(id));
}

export async function createWorkCalendarAction(
  body: CreateWorkCalendarBodyDto,
): Promise<ApiResponse<WorkCalendarDto>> {
  return handleApi(() => postWorkCalendar(body));
}

export async function updateWorkCalendarAction(
  id: string,
  body: PatchWorkCalendarBodyDto,
): Promise<ApiResponse<WorkCalendarDto>> {
  return handleApi(() => patchWorkCalendar(id, body));
}

export async function deleteWorkCalendarAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteWorkCalendar(id));
}

export async function findCalendarHolidaysAction(
  calendarId: string,
  year: number,
): Promise<ApiResponse<CalendarHolidayDto[]>> {
  return handleApi(() => getCalendarHolidays(calendarId, year));
}

export async function createCalendarHolidayAction(
  calendarId: string,
  body: CreateCalendarHolidayBodyDto,
): Promise<ApiResponse<CalendarHolidayDto>> {
  return handleApi(() => postCalendarHoliday(calendarId, body));
}

export async function updateCalendarHolidayAction(
  id: string,
  body: PatchCalendarHolidayBodyDto,
): Promise<ApiResponse<CalendarHolidayDto>> {
  return handleApi(() => patchCalendarHoliday(id, body));
}

export async function deleteCalendarHolidayAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteCalendarHoliday(id));
}
