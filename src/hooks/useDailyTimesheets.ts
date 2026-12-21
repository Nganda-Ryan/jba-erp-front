"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  clientValidateDailyActivitiesAction,
  findDailyActivitiesAction,
  findDailyTimesheetsAction,
  findMonthlyTimesheetAction,
  findMonthlyTimesheetsAction,
  findMyDailyTimesheetAction,
  findMyDailyTimesheetsAction,
  findMyMonthlyTimesheetsAction,
  generateMonthlyTimesheetsAction,
  rejectDailyActivityAction,
  saveMyDailyTimesheetAction,
  validateDailyActivityAction,
  validateDailyActivityWeekAction,
} from "@/actions/daily-timesheets.actions";
import type {
  DailyActivityListQueryDto,
  DailyTimesheetSelfListQueryDto,
  GenerateMonthlyTimesheetsBodyDto,
  MonthlyTimesheetListQueryDto,
  PutDailyTimesheetBodyDto,
  ValidateDailyActivityWeekBodyDto,
} from "@/types/dto/timesheets/daily-timesheets.dto";
import type {
  ClientValidateTimesheetsBodyDto,
  RejectTimesheetBodyDto,
} from "@/types/dto/timesheets/timesheets.dto";

const dailyRootKey = ["daily-timesheets"] as const;
const monthlyRootKey = ["monthly-timesheets"] as const;
const STALE_MS = 30_000;

function invalidateDaily(queryClient: ReturnType<typeof useQueryClient>) {
  void queryClient.invalidateQueries({ queryKey: [...dailyRootKey] });
  void queryClient.invalidateQueries({ queryKey: ["projects"] });
}

export function useMyDailyTimesheetList(
  query: DailyTimesheetSelfListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...dailyRootKey, "list", "me", query] as const,
    queryFn: () => findMyDailyTimesheetsAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useMyDailyTimesheet(workDate: string | null, enabled = true) {
  const date = workDate ?? "";
  return useQuery({
    queryKey: [...dailyRootKey, "day", date] as const,
    queryFn: () => findMyDailyTimesheetAction(date),
    enabled: enabled && date.length > 0,
    staleTime: STALE_MS,
  });
}

export function useDailyTimesheetSave() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { workDate: string; body: PutDailyTimesheetBodyDto }) =>
      saveMyDailyTimesheetAction(vars.workDate, vars.body),
    onSuccess: async (res) => {
      if (!res.error) invalidateDaily(queryClient);
    },
  });
}

/** Journée déclarée par un collaborateur (vue équipe : revue PM / PMO). */
export function useDailyTimesheetForUser(
  userId: string | null,
  workDate: string | null,
  enabled = true,
) {
  const uid = userId ?? "";
  const date = workDate ?? "";
  return useQuery({
    queryKey: [...dailyRootKey, "user-day", uid, date] as const,
    queryFn: () =>
      findDailyTimesheetsAction({ userId: uid, from: date, to: date, limit: 1 }),
    enabled: enabled && uid.length > 0 && date.length > 0,
    staleTime: STALE_MS,
  });
}

export function useDailyActivityList(query: DailyActivityListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...dailyRootKey, "activities", query] as const,
    queryFn: () => findDailyActivitiesAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useDailyActivityValidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => validateDailyActivityAction(id),
    onSuccess: async (res) => {
      if (!res.error) invalidateDaily(queryClient);
    },
  });
}

export function useDailyActivityReject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; body: RejectTimesheetBodyDto }) =>
      rejectDailyActivityAction(vars.id, vars.body),
    onSuccess: async (res) => {
      if (!res.error) invalidateDaily(queryClient);
    },
  });
}

export function useDailyActivityValidateWeek() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ValidateDailyActivityWeekBodyDto) =>
      validateDailyActivityWeekAction(body),
    onSuccess: async (res) => {
      if (!res.error) invalidateDaily(queryClient);
    },
  });
}

export function useDailyActivityClientValidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ClientValidateTimesheetsBodyDto) =>
      clientValidateDailyActivitiesAction(body),
    onSuccess: async (res) => {
      if (!res.error) invalidateDaily(queryClient);
    },
  });
}

export function useMyMonthlyTimesheetList(
  query: MonthlyTimesheetListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...monthlyRootKey, "list", "me", query] as const,
    queryFn: () => findMyMonthlyTimesheetsAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useMonthlyTimesheetList(
  query: MonthlyTimesheetListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...monthlyRootKey, "list", query] as const,
    queryFn: () => findMonthlyTimesheetsAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useMonthlyTimesheet(id: string | null, enabled = true) {
  const sheetId = id ?? "";
  return useQuery({
    queryKey: [...monthlyRootKey, "detail", sheetId] as const,
    queryFn: () => findMonthlyTimesheetAction(sheetId),
    enabled: enabled && sheetId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useMonthlyTimesheetsGenerate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: GenerateMonthlyTimesheetsBodyDto) =>
      generateMonthlyTimesheetsAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        void queryClient.invalidateQueries({ queryKey: [...monthlyRootKey] });
        void queryClient.invalidateQueries({ queryKey: [...dailyRootKey] });
      }
    },
  });
}
