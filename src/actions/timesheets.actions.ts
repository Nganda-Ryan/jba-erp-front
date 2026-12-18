"use server";

import { handleApi } from "@/lib/api/handle-api";
import {
  deleteTimesheet,
  getTimesheet,
  getTimesheetDailyChecks,
  getMyTimesheets,
  getTimesheets,
  patchTimesheet,
  postTimesheet,
  postTimesheetClientValidate,
  postTimesheetDailyChecksRun,
  postTimesheetReject,
  postTimesheetSubmit,
  postTimesheetSubmitPeriod,
  postTimesheetValidate,
  postTimesheetValidateWeek,
} from "@/services/timesheets/timesheets.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  ClientValidateTimesheetsBodyDto,
  CreateTimesheetBodyDto,
  PatchTimesheetBodyDto,
  RejectTimesheetBodyDto,
  RunTimesheetDailyChecksBodyDto,
  SubmitTimesheetPeriodBodyDto,
  TimesheetClientValidationResultDto,
  TimesheetDailyCheckDto,
  TimesheetDailyCheckListQueryDto,
  TimesheetDailyCheckRunResultDto,
  TimesheetDto,
  TimesheetListQueryDto,
  TimesheetListResponseDto,
  TimesheetSelfListQueryDto,
  TimesheetSubmitResultDto,
  TimesheetWeekValidationResultDto,
  ValidateTimesheetWeekBodyDto,
} from "@/types/dto/timesheets/timesheets.dto";

export async function findAllTimesheetsAction(
  query?: TimesheetListQueryDto,
): Promise<ApiResponse<TimesheetListResponseDto>> {
  return handleApi(() => getTimesheets(query));
}

export async function findMyTimesheetsAction(
  query?: TimesheetSelfListQueryDto,
): Promise<ApiResponse<TimesheetListResponseDto>> {
  return handleApi(() => getMyTimesheets(query));
}

export async function findOneTimesheetAction(
  id: string,
): Promise<ApiResponse<TimesheetDto>> {
  return handleApi(() => getTimesheet(id));
}

export async function createTimesheetAction(
  body: CreateTimesheetBodyDto,
): Promise<ApiResponse<TimesheetDto>> {
  return handleApi(() => postTimesheet(body));
}

export async function updateTimesheetAction(
  id: string,
  body: PatchTimesheetBodyDto,
): Promise<ApiResponse<TimesheetDto>> {
  return handleApi(() => patchTimesheet(id, body));
}

export async function deleteTimesheetAction(
  id: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteTimesheet(id));
}

export async function submitTimesheetAction(
  id: string,
): Promise<ApiResponse<TimesheetDto>> {
  return handleApi(() => postTimesheetSubmit(id));
}

export async function submitTimesheetPeriodAction(
  body: SubmitTimesheetPeriodBodyDto,
): Promise<ApiResponse<TimesheetSubmitResultDto>> {
  return handleApi(() => postTimesheetSubmitPeriod(body));
}

export async function validateTimesheetAction(
  id: string,
): Promise<ApiResponse<TimesheetDto>> {
  return handleApi(() => postTimesheetValidate(id));
}

export async function rejectTimesheetAction(
  id: string,
  body: RejectTimesheetBodyDto,
): Promise<ApiResponse<TimesheetDto>> {
  return handleApi(() => postTimesheetReject(id, body));
}

export async function validateTimesheetWeekAction(
  body: ValidateTimesheetWeekBodyDto,
): Promise<ApiResponse<TimesheetWeekValidationResultDto>> {
  return handleApi(() => postTimesheetValidateWeek(body));
}

export async function clientValidateTimesheetsAction(
  body: ClientValidateTimesheetsBodyDto,
): Promise<ApiResponse<TimesheetClientValidationResultDto>> {
  return handleApi(() => postTimesheetClientValidate(body));
}

export async function findTimesheetDailyChecksAction(
  query: TimesheetDailyCheckListQueryDto,
): Promise<ApiResponse<TimesheetDailyCheckDto[]>> {
  return handleApi(() => getTimesheetDailyChecks(query));
}

export async function runTimesheetDailyChecksAction(
  body: RunTimesheetDailyChecksBodyDto,
): Promise<ApiResponse<TimesheetDailyCheckRunResultDto>> {
  return handleApi(() => postTimesheetDailyChecksRun(body));
}