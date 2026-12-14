"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  getAttendanceList,
  getAttendanceToday,
} from "@/services/attendance/attendance.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  AttendanceDto,
  AttendanceListQueryDto,
} from "@/types/dto/attendance/attendance.dto";

export async function getAttendanceTodayAction(): Promise<
  ApiResponse<AttendanceDto>
> {
  return handleApi(() => getAttendanceToday());
}

export async function getAttendanceListAction(
  query: AttendanceListQueryDto,
): Promise<ApiResponse<AttendanceDto[]>> {
  return handleApi(() => getAttendanceList(query));
}
