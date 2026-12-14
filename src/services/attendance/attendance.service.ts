import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  AttendanceDto,
  AttendanceListQueryDto,
} from "@/types/dto/attendance/attendance.dto";

export async function getAttendanceToday(): Promise<AttendanceDto> {
  const { data } = await apiPrivate.get<AttendanceDto>(
    "api/v1/attendance/today",
  );
  return data;
}

export async function getAttendanceList(
  query: AttendanceListQueryDto,
): Promise<AttendanceDto[]> {
  const { data } = await apiPrivate.get<AttendanceDto[]>("api/v1/attendance", {
    params: {
      userId: query.userId,
      from: query.from,
      to: query.to,
    },
  });
  return data;
}
