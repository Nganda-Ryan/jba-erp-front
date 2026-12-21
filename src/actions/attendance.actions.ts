"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  getAttendanceList,
  getMyAttendanceList,
  getAttendanceToday,
  postAttendanceCheckIn,
  postAttendanceLateNotice,
} from "@/services/attendance/attendance.service";
import {
  getTeamAttendanceList,
  getTeamRegister,
  postTeamRegisterValidate,
} from "@/services/attendance/attendance-registers.service";
import { getMonthlyRegister } from "@/services/attendance/monthly-registers.service";
import type { ApiResponse } from "@/types/api-response";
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
import type {
  TeamAttendanceListQueryDto,
  TeamAttendanceListResponseDto,
  TeamRegisterQueryDto,
  TeamRegisterResponseDto,
  TeamRegisterValidationDto,
  ValidateTeamRegisterBodyDto,
} from "@/types/dto/attendance/attendance-registers.dto";
import type {
  MonthlyRegisterDto,
  MonthlyRegisterQueryDto,
} from "@/types/dto/attendance/monthly-register.dto";

export async function getAttendanceTodayAction(): Promise<
  ApiResponse<AttendanceTodayDto>
> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceRead);
    return getAttendanceToday();
  });
}

export async function getAttendanceListAction(
  query: AttendanceListQueryDto,
): Promise<ApiResponse<AttendanceListResponseDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceRead);
    return getAttendanceList(query);
  });
}

export async function getMyAttendanceListAction(
  query: AttendanceSelfListQueryDto,
): Promise<ApiResponse<AttendanceListResponseDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceRead);
    return getMyAttendanceList(query);
  });
}

export async function postAttendanceCheckInAction(
  body: CheckInBodyDto = {},
): Promise<ApiResponse<AttendanceDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceWrite);
    return postAttendanceCheckIn(body);
  });
}

export async function postAttendanceLateNoticeAction(
  body: LateNoticeBodyDto = {},
): Promise<ApiResponse<LateNoticeResultDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.attendanceWrite);
    return postAttendanceLateNotice(body);
  });
}

export async function getTeamAttendanceListAction(
  query: TeamAttendanceListQueryDto,
): Promise<ApiResponse<TeamAttendanceListResponseDto>> {
  return handleApi(() => getTeamAttendanceList(query));
}

export async function getTeamRegisterAction(
  query: TeamRegisterQueryDto = {},
): Promise<ApiResponse<TeamRegisterResponseDto>> {
  return handleApi(() => getTeamRegister(query));
}

export async function postTeamRegisterValidateAction(
  body: ValidateTeamRegisterBodyDto = {},
): Promise<ApiResponse<TeamRegisterValidationDto>> {
  return handleApi(() => postTeamRegisterValidate(body));
}

export async function getMonthlyRegisterAction(
  query: MonthlyRegisterQueryDto,
): Promise<ApiResponse<MonthlyRegisterDto>> {
  return handleApi(() => getMonthlyRegister(query));
}
