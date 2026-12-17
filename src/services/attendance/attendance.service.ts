import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  AttendanceDto,
  AttendanceListQueryDto,
  AttendanceTodayDto,
} from "@/types/dto/attendance/attendance.dto";
import type {
  CheckInBodyDto,
  LateNoticeBodyDto,
  LateNoticeResultDto,
} from "@/types/dto/attendance/attendance-mutations.dto";

export async function getAttendanceToday(): Promise<AttendanceTodayDto> {
  const { data } = await apiPrivate.get<AttendanceTodayDto>(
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

export async function postAttendanceCheckIn(
  body: CheckInBodyDto,
): Promise<AttendanceDto> {
  const { data } = await apiPrivate.post<AttendanceDto>(
    "api/v1/attendance/check-in",
    body,
  );
  return data;
}

export async function postAttendanceLateNotice(
  body: LateNoticeBodyDto,
): Promise<LateNoticeResultDto> {
  const { data } = await apiPrivate.post<LateNoticeResultDto>(
    "api/v1/attendance/late-notice",
    body,
  );
  return data;
}
