"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  clientValidateTimesheetsAction,
  createTimesheetAction,
  deleteTimesheetAction,
  findAllTimesheetsAction,
  findMyTimesheetsAction,
  findOneTimesheetAction,
  findTimesheetDailyChecksAction,
  rejectTimesheetAction,
  runTimesheetDailyChecksAction,
  submitTimesheetAction,
  submitTimesheetPeriodAction,
  updateTimesheetAction,
  validateTimesheetAction,
  validateTimesheetWeekAction,
} from "@/actions/timesheets.actions";
import type {
  ClientValidateTimesheetsBodyDto,
  CreateTimesheetBodyDto,
  PatchTimesheetBodyDto,
  RejectTimesheetBodyDto,
  RunTimesheetDailyChecksBodyDto,
  SubmitTimesheetPeriodBodyDto,
  TimesheetDailyCheckListQueryDto,
  TimesheetListQueryDto,
  TimesheetSelfListQueryDto,
  ValidateTimesheetWeekBodyDto,
} from "@/types/dto/timesheets/timesheets.dto";

const timesheetsRootKey = ["timesheets"] as const;
const STALE_MS = 30_000;

function invalidateTimesheets(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
}

export function useTimesheetList(query: TimesheetListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...timesheetsRootKey, "list", query] as const,
    queryFn: () => findAllTimesheetsAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useMyTimesheetList(
  query: TimesheetSelfListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...timesheetsRootKey, "list", "me", query] as const,
    queryFn: () => findMyTimesheetsAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useTimesheet(id: string | null, enabled = true) {
  const entryId = id ?? "";
  return useQuery({
    queryKey: [...timesheetsRootKey, "detail", entryId] as const,
    queryFn: () => findOneTimesheetAction(entryId),
    enabled: enabled && entryId.length > 0,
    staleTime: STALE_MS,
  });
}

export function useTimesheetCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateTimesheetBodyDto) => createTimesheetAction(body),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchTimesheetBodyDto) => updateTimesheetAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetDelete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTimesheetAction(id),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetSubmit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => submitTimesheetAction(id),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetSubmitPeriod() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: SubmitTimesheetPeriodBodyDto) => submitTimesheetPeriodAction(body),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetValidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => validateTimesheetAction(id),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
        await queryClient.invalidateQueries({ queryKey: ["projects"] });
      }
    },
  });
}

export function useTimesheetReject() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (vars: { id: string; body: RejectTimesheetBodyDto }) =>
      rejectTimesheetAction(vars.id, vars.body),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetValidateWeek() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ValidateTimesheetWeekBodyDto) => validateTimesheetWeekAction(body),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
        await queryClient.invalidateQueries({ queryKey: ["projects"] });
      }
    },
  });
}

export function useTimesheetClientValidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ClientValidateTimesheetsBodyDto) =>
      clientValidateTimesheetsAction(body),
    onSuccess: async (res) => {
      if (!res.error) await queryClient.invalidateQueries({ queryKey: [...timesheetsRootKey] });
    },
  });
}

export function useTimesheetDailyCheckList(
  query: TimesheetDailyCheckListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...timesheetsRootKey, "daily-checks", query] as const,
    queryFn: () => findTimesheetDailyChecksAction(query),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: STALE_MS,
  });
}

export function useTimesheetDailyChecksRun() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RunTimesheetDailyChecksBodyDto) => runTimesheetDailyChecksAction(body),
    onSuccess: async (res) => {
      if (!res.error) invalidateTimesheets(queryClient);
    },
  });
}