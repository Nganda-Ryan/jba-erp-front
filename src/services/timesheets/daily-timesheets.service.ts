import "server-only";

import { apiPrivate } from "@/lib/api/client";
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

export async function getMyDailyTimesheets(
  query?: DailyTimesheetSelfListQueryDto,
): Promise<DailyTimesheetListResponseDto> {
  const { data } = await apiPrivate.get<DailyTimesheetListResponseDto>(
    "api/v1/daily-timesheets/me",
    { params: query },
  );
  return data;
}

export async function getMyDailyTimesheet(workDate: string): Promise<DailyTimesheetDto> {
  const { data } = await apiPrivate.get<DailyTimesheetDto>(
    `api/v1/daily-timesheets/me/${workDate}`,
  );
  return data;
}

export async function putMyDailyTimesheet(
  workDate: string,
  body: PutDailyTimesheetBodyDto,
): Promise<DailyTimesheetDto> {
  const { data } = await apiPrivate.put<DailyTimesheetDto>(
    `api/v1/daily-timesheets/me/${workDate}`,
    body,
  );
  return data;
}

export async function getDailyTimesheets(
  query?: DailyTimesheetListQueryDto,
): Promise<DailyTimesheetListResponseDto> {
  const { data } = await apiPrivate.get<DailyTimesheetListResponseDto>(
    "api/v1/daily-timesheets",
    { params: query },
  );
  return data;
}

export async function getDailyActivities(
  query?: DailyActivityListQueryDto,
): Promise<DailyActivityListResponseDto> {
  const { data } = await apiPrivate.get<DailyActivityListResponseDto>(
    "api/v1/daily-timesheets/activities",
    { params: query },
  );
  return {
    ...data,
    collaborators: data.collaborators ?? [],
    projects: data.projects ?? [],
    items: data.items ?? [],
  };
}

export async function postDailyActivityValidate(id: string): Promise<DailyActivityDto> {
  const { data } = await apiPrivate.post<DailyActivityDto>(
    `api/v1/daily-timesheets/activities/${id}/validate`,
  );
  return data;
}

export async function postDailyActivityReject(
  id: string,
  body: RejectTimesheetBodyDto,
): Promise<DailyActivityDto> {
  const { data } = await apiPrivate.post<DailyActivityDto>(
    `api/v1/daily-timesheets/activities/${id}/reject`,
    body,
  );
  return data;
}

export async function postDailyActivityValidateWeek(
  body: ValidateDailyActivityWeekBodyDto,
): Promise<DailyActivityWeekValidationResultDto> {
  const { data } = await apiPrivate.post<DailyActivityWeekValidationResultDto>(
    "api/v1/daily-timesheets/validate-week",
    body,
  );
  return data;
}

export async function postDailyActivityClientValidate(
  body: ClientValidateTimesheetsBodyDto,
): Promise<TimesheetClientValidationResultDto> {
  const { data } = await apiPrivate.post<TimesheetClientValidationResultDto>(
    "api/v1/daily-timesheets/client-validate",
    body,
  );
  return data;
}

export async function getMyMonthlyTimesheets(
  query?: MonthlyTimesheetListQueryDto,
): Promise<MonthlyTimesheetListResponseDto> {
  const { data } = await apiPrivate.get<MonthlyTimesheetListResponseDto>(
    "api/v1/timesheets/monthly/me",
    { params: query },
  );
  return data;
}

export async function getMonthlyTimesheets(
  query?: MonthlyTimesheetListQueryDto,
): Promise<MonthlyTimesheetListResponseDto> {
  const { data } = await apiPrivate.get<MonthlyTimesheetListResponseDto>(
    "api/v1/timesheets/monthly",
    { params: query },
  );
  return data;
}

export async function getMonthlyTimesheet(id: string): Promise<MonthlyTimesheetDto> {
  const { data } = await apiPrivate.get<MonthlyTimesheetDto>(
    `api/v1/timesheets/monthly/${id}`,
  );
  return data;
}

export async function postMonthlyTimesheetsGenerate(
  body: GenerateMonthlyTimesheetsBodyDto,
): Promise<GenerateMonthlyTimesheetsResultDto> {
  const { data } = await apiPrivate.post<GenerateMonthlyTimesheetsResultDto>(
    "api/v1/timesheets/monthly/generate",
    body,
  );
  return data;
}
