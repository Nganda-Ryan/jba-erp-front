"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  createCalendarHolidayAction,
  createWorkCalendarAction,
  deleteCalendarHolidayAction,
  deleteWorkCalendarAction,
  findAllWorkCalendarsAction,
  findCalendarHolidaysAction,
  findCalendarHolidaysPageAction,
  findOneWorkCalendarAction,
  updateCalendarHolidayAction,
  updateWorkCalendarAction,
} from "@/actions/work-calendars.actions";
import type {
  CalendarHolidayListQueryDto,
  CreateCalendarHolidayBodyDto,
  CreateWorkCalendarBodyDto,
  PatchCalendarHolidayBodyDto,
  PatchWorkCalendarBodyDto,
} from "@/types/dto/organization/work-calendars.dto";

export type CalendarHolidayRange = {
  from: string;
  to: string;
};

const calendarsRootKey = ["work-calendars"] as const;
const calendarStaleTime = 30_000;

function invalidateCalendars(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...calendarsRootKey] });
}

export function useWorkCalendarList(enabled = true) {
  return useQuery({
    queryKey: [...calendarsRootKey, "list"] as const,
    queryFn: () => findAllWorkCalendarsAction(),
    enabled,
    staleTime: calendarStaleTime,
  });
}

export function useWorkCalendar(id: string, enabled = true) {
  return useQuery({
    queryKey: [...calendarsRootKey, "detail", id] as const,
    queryFn: () => findOneWorkCalendarAction(id),
    enabled: enabled && id.length > 0,
    staleTime: calendarStaleTime,
  });
}

export function useCalendarHolidays(
  calendarId: string,
  query: CalendarHolidayListQueryDto,
  enabled = true,
) {
  const hasScope =
    query.year !== undefined ||
    (query.from !== undefined && query.to !== undefined);
  return useQuery({
    queryKey: [
      ...calendarsRootKey,
      "holidays",
      calendarId,
      query,
    ] as const,
    queryFn: () => findCalendarHolidaysAction(calendarId, query),
    enabled: enabled && calendarId.length > 0 && hasScope,
    staleTime: calendarStaleTime,
  });
}

export function useCalendarHolidaysRange(
  calendarId: string,
  range: CalendarHolidayRange | null,
  enabled = true,
) {
  return useCalendarHolidays(
    calendarId,
    range ? { from: range.from, to: range.to, order: "ASC" } : {},
    enabled && range != null,
  );
}

export function useCalendarHolidaysPage(
  calendarId: string,
  query: CalendarHolidayListQueryDto,
  enabled = true,
) {
  const hasScope =
    query.year !== undefined ||
    (query.from !== undefined && query.to !== undefined);
  return useQuery({
    queryKey: [
      ...calendarsRootKey,
      "holidays-page",
      calendarId,
      query,
    ] as const,
    queryFn: () => findCalendarHolidaysPageAction(calendarId, query),
    enabled: enabled && calendarId.length > 0 && hasScope,
    staleTime: calendarStaleTime,
  });
}

export function useWorkCalendarCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateWorkCalendarBodyDto) =>
      createWorkCalendarAction(body),
    onSuccess: (res) => {
      if (!res.error) invalidateCalendars(queryClient);
    },
  });
}

export function useWorkCalendarUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchWorkCalendarBodyDto) =>
      updateWorkCalendarAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateCalendars(queryClient);
    },
  });
}

export function useWorkCalendarDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteWorkCalendarAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateCalendars(queryClient);
    },
  });
}

export function useCalendarHolidayCreate(calendarId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateCalendarHolidayBodyDto) =>
      createCalendarHolidayAction(calendarId, body),
    onSuccess: (res) => {
      if (!res.error) invalidateCalendars(queryClient);
    },
  });
}

export function useCalendarHolidayUpdate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: PatchCalendarHolidayBodyDto;
    }) => updateCalendarHolidayAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateCalendars(queryClient);
    },
  });
}

export function useCalendarHolidayDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteCalendarHolidayAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateCalendars(queryClient);
    },
  });
}
