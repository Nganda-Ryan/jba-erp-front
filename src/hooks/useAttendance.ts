"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  getAttendanceListAction,
  getAttendanceTodayAction,
  getMonthlyRegisterAction,
  getTeamRegisterAction,
  postAttendanceCheckInAction,
  postAttendanceLateNoticeAction,
  postTeamRegisterValidateAction,
} from "@/actions/attendance.actions";
import { useIsHydrated } from "@/hooks/useIsHydrated";
import type { AttendanceListQueryDto } from "@/types/dto/attendance/attendance.dto";
import type {
  CheckInBodyDto,
  LateNoticeBodyDto,
} from "@/types/dto/attendance/attendance-mutations.dto";
import type {
  TeamRegisterQueryDto,
  ValidateTeamRegisterBodyDto,
} from "@/types/dto/attendance/attendance-registers.dto";
import type { MonthlyRegisterQueryDto } from "@/types/dto/attendance/monthly-register.dto";
const ATTENDANCE_STALE_MS = 30_000;

export const attendanceQueryKey = ["attendance"] as const;

async function invalidateAttendance(queryClient: ReturnType<typeof useQueryClient>) {
  await queryClient.invalidateQueries({ queryKey: [...attendanceQueryKey] });
}

export function useAttendanceToday() {
  const hydrated = useIsHydrated();
  return useQuery({
    queryKey: [...attendanceQueryKey, "today"] as const,
    queryFn: () => getAttendanceTodayAction(),
    enabled: hydrated,
    staleTime: ATTENDANCE_STALE_MS,
    refetchInterval: (query) => {
      const current = query.state.data;
      if (!current || current.error || !current.data?.declaredAt) return 5_000;
      return 60_000;
    },
    refetchIntervalInBackground: true,
  });
}

export function useAttendanceList(
  query: AttendanceListQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...attendanceQueryKey, "list", query] as const,
    queryFn: () => getAttendanceListAction(query),
    enabled: enabled && Boolean(query.from && query.to),
    staleTime: ATTENDANCE_STALE_MS,
  });
}

export function useAttendanceCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CheckInBodyDto) => postAttendanceCheckInAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateAttendance(queryClient);
    },
  });
}

export function useAttendanceLateNotice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: LateNoticeBodyDto) =>
      postAttendanceLateNoticeAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateAttendance(queryClient);
    },
  });
}

export function useTeamRegister(query: TeamRegisterQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...attendanceQueryKey, "team-register", query] as const,
    queryFn: () => getTeamRegisterAction(query),
    enabled: enabled && Boolean(query.date),
    staleTime: ATTENDANCE_STALE_MS,
  });
}

export function useTeamRegisterValidate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: ValidateTeamRegisterBodyDto) =>
      postTeamRegisterValidateAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateAttendance(queryClient);
    },
  });
}

export function useMonthlyRegister(
  query: MonthlyRegisterQueryDto,
  enabled = true,
) {
  return useQuery({
    queryKey: [...attendanceQueryKey, "monthly-register", query] as const,
    queryFn: () => getMonthlyRegisterAction(query),
    enabled: enabled && Boolean(query.month),
    staleTime: ATTENDANCE_STALE_MS,
  });
}
