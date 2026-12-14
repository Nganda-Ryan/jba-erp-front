"use client";

import { useQuery } from "@tanstack/react-query";

import {
  getAttendanceListAction,
  getAttendanceTodayAction,
} from "@/actions/attendance.actions";
import type { AttendanceListQueryDto } from "@/types/dto/attendance/attendance.dto";

export const attendanceQueryKey = ["attendance"] as const;

export function useAttendanceToday() {
  return useQuery({
    queryKey: [...attendanceQueryKey, "today"] as const,
    queryFn: () => getAttendanceTodayAction(),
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
  });
}
