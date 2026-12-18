import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  AttendanceDto,
  AttendanceListQueryDto,
  AttendanceListResponseDto,
  AttendanceSelfListQueryDto,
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

function normalizeAttendanceList(
  payload: AttendanceDto[] | AttendanceListResponseDto,
): AttendanceListResponseDto {
  if (Array.isArray(payload)) {
    const total = payload.length;
    return {
      items: payload,
      meta: {
        total,
        page: 1,
        limit: Math.max(total, 1),
        totalPages: total === 0 ? 0 : 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    };
  }
  return { items: payload.items ?? [], meta: payload.meta };
}

export async function getAttendanceList(
  query: AttendanceListQueryDto,
): Promise<AttendanceListResponseDto> {
  const { data } = await apiPrivate.get<AttendanceDto[] | AttendanceListResponseDto>(
    "api/v1/attendance",
    {
      params: {
        userId: query.userId,
        from: query.from,
        to: query.to,
        page: query.page,
        limit: query.limit,
        order: query.order,
        status: query.status,
      },
    },
  );
  return normalizeAttendanceList(data);
}

export async function getMyAttendanceList(
  query: AttendanceSelfListQueryDto,
): Promise<AttendanceListResponseDto> {
  const { data } = await apiPrivate.get<AttendanceListResponseDto>(
    "api/v1/attendance/me",
    {
      params: {
        from: query.from,
        to: query.to,
        page: query.page,
        limit: query.limit,
        order: query.order,
        status: query.status,
      },
    },
  );
  return normalizeAttendanceList(data);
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
