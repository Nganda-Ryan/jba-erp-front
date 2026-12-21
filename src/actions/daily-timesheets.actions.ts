"use server";

import { handleApi } from "@/lib/api/handle-api";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionForAction } from "@/lib/rbac/require-catalog-permission-action";
import {
  getDailyActivities,
  getDailyTimesheets,
  getMonthlyTimesheet,
  getMonthlyTimesheets,
  getMyDailyTimesheet,
  getMyDailyTimesheets,
  getMyMonthlyTimesheets,
  postDailyActivityClientValidate,
  postDailyActivityReject,
  postDailyActivityValidate,
  postDailyActivityValidateWeek,
  postMonthlyTimesheetsGenerate,
  putMyDailyTimesheet,
} from "@/services/timesheets/daily-timesheets.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  DailyActivityDto,
  DailyActivityListQueryDto,
  DailyActivityListResponseDto,
  DailyActivityWeekValidationResultDto,
  DailyTimesheetDto,
  DailyTimesheetListQueryDto,
  DailyTimesheetListResponseDto,
  DailyTimesheetSelfListQueryDto,
  GenerateMonthlyTimesheetsBodyDto,
  GenerateMonthlyTimesheetsResultDto,
  MonthlyTimesheetDto,
  MonthlyTimesheetListQueryDto,
  MonthlyTimesheetListResponseDto,
  PutDailyTimesheetBodyDto,
  ValidateDailyActivityWeekBodyDto,
} from "@/types/dto/timesheets/daily-timesheets.dto";
import type {
  ClientValidateTimesheetsBodyDto,
  RejectTimesheetBodyDto,
  TimesheetClientValidationResultDto,
} from "@/types/dto/timesheets/timesheets.dto";

export async function findMyDailyTimesheetsAction(
  query?: DailyTimesheetSelfListQueryDto,
): Promise<ApiResponse<DailyTimesheetListResponseDto>> {
  return handleApi(() => getMyDailyTimesheets(query));
}

export async function findMyDailyTimesheetAction(
  workDate: string,
): Promise<ApiResponse<DailyTimesheetDto>> {
  return handleApi(() => getMyDailyTimesheet(workDate));
}

export async function saveMyDailyTimesheetAction(
  workDate: string,
  body: PutDailyTimesheetBodyDto,
): Promise<ApiResponse<DailyTimesheetDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.timesheetsWrite);
    return putMyDailyTimesheet(workDate, body);
  });
}

export async function findDailyTimesheetsAction(
  query?: DailyTimesheetListQueryDto,
): Promise<ApiResponse<DailyTimesheetListResponseDto>> {
  return handleApi(() => getDailyTimesheets(query));
}

export async function findDailyActivitiesAction(
  query?: DailyActivityListQueryDto,
): Promise<ApiResponse<DailyActivityListResponseDto>> {
  return handleApi(() => getDailyActivities(query));
}

export async function validateDailyActivityAction(
  id: string,
): Promise<ApiResponse<DailyActivityDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.timesheetsWrite);
    return postDailyActivityValidate(id);
  });
}

export async function rejectDailyActivityAction(
  id: string,
  body: RejectTimesheetBodyDto,
): Promise<ApiResponse<DailyActivityDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.timesheetsWrite);
    return postDailyActivityReject(id, body);
  });
}

export async function validateDailyActivityWeekAction(
  body: ValidateDailyActivityWeekBodyDto,
): Promise<ApiResponse<DailyActivityWeekValidationResultDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.timesheetsWrite);
    return postDailyActivityValidateWeek(body);
  });
}

export async function clientValidateDailyActivitiesAction(
  body: ClientValidateTimesheetsBodyDto,
): Promise<ApiResponse<TimesheetClientValidationResultDto>> {
  return handleApi(() => postDailyActivityClientValidate(body));
}

export async function findMyMonthlyTimesheetsAction(
  query?: MonthlyTimesheetListQueryDto,
): Promise<ApiResponse<MonthlyTimesheetListResponseDto>> {
  return handleApi(() => getMyMonthlyTimesheets(query));
}

export async function findMonthlyTimesheetsAction(
  query?: MonthlyTimesheetListQueryDto,
): Promise<ApiResponse<MonthlyTimesheetListResponseDto>> {
  return handleApi(() => getMonthlyTimesheets(query));
}

export async function findMonthlyTimesheetAction(
  id: string,
): Promise<ApiResponse<MonthlyTimesheetDto>> {
  return handleApi(() => getMonthlyTimesheet(id));
}

export async function generateMonthlyTimesheetsAction(
  body: GenerateMonthlyTimesheetsBodyDto,
): Promise<ApiResponse<GenerateMonthlyTimesheetsResultDto>> {
  return handleApi(async () => {
    await requireCatalogPermissionForAction(CATALOG_PERMISSION.timesheetsGenerate);
    return postMonthlyTimesheetsGenerate(body);
  });
}
