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
  findOneWorkCalendarAction,
  updateCalendarHolidayAction,
  updateWorkCalendarAction,
} from "@/actions/work-calendars.actions";
import type {
  CreateCalendarHolidayBodyDto,
  CreateWorkCalendarBodyDto,
  PatchCalendarHolidayBodyDto,
  PatchWorkCalendarBodyDto,
} from "@/types/dto/organization/work-calendars.dto";

const calendarsRootKey = ["work-calendars"] as const;

function invalidateCalendars(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...calendarsRootKey] });
}

export function useWorkCalendarList(enabled = true) {
  return useQuery({
    queryKey: [...calendarsRootKey, "list"] as const,
    queryFn: () => findAllWorkCalendarsAction(),
    enabled,
  });
}

export function useWorkCalendar(id: string, enabled = true) {
  return useQuery({
    queryKey: [...calendarsRootKey, "detail", id] as const,
    queryFn: () => findOneWorkCalendarAction(id),
    enabled: enabled && id.length > 0,
  });
}

export function useCalendarHolidays(
  calendarId: string,
  year: number,
  enabled = true,
) {
  return useQuery({
    queryKey: [...calendarsRootKey, "holidays", calendarId, year] as const,
    queryFn: () => findCalendarHolidaysAction(calendarId, year),
    enabled: enabled && calendarId.length > 0 && year >= 1900,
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
