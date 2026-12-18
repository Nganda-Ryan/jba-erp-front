import "server-only";

import { apiPrivate } from "@/lib/api/client";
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

function fallbackMeta(total: number): TimesheetListResponseDto["meta"] {
  return {
    total,
    page: 1,
    limit: Math.max(total, 1),
    totalPages: total === 0 ? 0 : 1,
    hasNextPage: false,
    hasPreviousPage: false,
  };
}

function normalizeList(
  payload: TimesheetDto[] | TimesheetListResponseDto,
): TimesheetListResponseDto {
  if (Array.isArray(payload)) {
    return { items: payload, projects: [], meta: fallbackMeta(payload.length) };
  }
  const items = payload.items ?? [];
  return {
    items,
    projects: payload.projects ?? [],
    meta: payload.meta ?? fallbackMeta(items.length),
  };
}

function normalizeChecks(
  payload: TimesheetDailyCheckDto[] | { items?: TimesheetDailyCheckDto[] },
): TimesheetDailyCheckDto[] {
  if (Array.isArray(payload)) return payload;
  return payload.items ?? [];
}

type TimesheetMutationPayload = TimesheetDto & {
  tasks?: TimesheetDto["tasks"];
};

function normalizeSubmitResult(
  payload: TimesheetSubmitResultDto & { entries?: TimesheetDto[] },
): TimesheetSubmitResultDto {
  return {
    submittedCount: payload.submittedCount,
    timesheets: payload.timesheets ?? payload.entries ?? [],
  };
}

function normalizeWeekValidation(
  payload: TimesheetWeekValidationResultDto & { entries?: TimesheetDto[] },
): TimesheetWeekValidationResultDto {
  return {
    userId: payload.userId,
    weekStart: payload.weekStart,
    weekEnd: payload.weekEnd,
    validatedCount: payload.validatedCount,
    timesheets: payload.timesheets ?? payload.entries ?? [],
  };
}

function normalizeClientValidation(
  payload: TimesheetClientValidationResultDto & { entries?: TimesheetDto[] },
): TimesheetClientValidationResultDto {
  return {
    projectId: payload.projectId,
    month: payload.month,
    validatedCount: payload.validatedCount,
    timesheets: payload.timesheets ?? payload.entries ?? [],
  };
}

export async function getTimesheets(
  query?: TimesheetListQueryDto,
): Promise<TimesheetListResponseDto> {
  const { data } = await apiPrivate.get<TimesheetDto[] | TimesheetListResponseDto>(
    "api/v1/timesheets",
    { params: query },
  );
  return normalizeList(data);
}

export async function getMyTimesheets(
  query?: TimesheetSelfListQueryDto,
): Promise<TimesheetListResponseDto> {
  const { data } = await apiPrivate.get<TimesheetListResponseDto>(
    "api/v1/timesheets/me",
    { params: query },
  );
  return normalizeList(data);
}

export async function getTimesheet(id: string): Promise<TimesheetDto> {
  const { data } = await apiPrivate.get<TimesheetMutationPayload>(
    `api/v1/timesheets/${id}`,
  );
  return { ...data, tasks: data.tasks ?? [] };
}

export async function postTimesheet(body: CreateTimesheetBodyDto): Promise<TimesheetDto> {
  const { data } = await apiPrivate.post<TimesheetMutationPayload>(
    "api/v1/timesheets",
    body,
  );
  return { ...data, tasks: data.tasks ?? [] };
}

export async function patchTimesheet(
  id: string,
  body: PatchTimesheetBodyDto,
): Promise<TimesheetDto> {
  const { data } = await apiPrivate.patch<TimesheetMutationPayload>(
    `api/v1/timesheets/${id}`,
    body,
  );
  return { ...data, tasks: data.tasks ?? [] };
}

export async function deleteTimesheet(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(
    `api/v1/timesheets/${id}`,
  );
  return data;
}

export async function postTimesheetSubmit(id: string): Promise<TimesheetDto> {
  const { data } = await apiPrivate.post<TimesheetMutationPayload>(
    `api/v1/timesheets/${id}/submit`,
  );
  return { ...data, tasks: data.tasks ?? [] };
}

export async function postTimesheetSubmitPeriod(
  body: SubmitTimesheetPeriodBodyDto,
): Promise<TimesheetSubmitResultDto> {
  const { data } = await apiPrivate.post<
    TimesheetSubmitResultDto & { entries?: TimesheetDto[] }
  >("api/v1/timesheets/submit-period", body);
  return normalizeSubmitResult(data);
}

export async function postTimesheetValidate(id: string): Promise<TimesheetDto> {
  const { data } = await apiPrivate.post<TimesheetMutationPayload>(
    `api/v1/timesheets/${id}/validate`,
  );
  return { ...data, tasks: data.tasks ?? [] };
}

export async function postTimesheetReject(
  id: string,
  body: RejectTimesheetBodyDto,
): Promise<TimesheetDto> {
  const { data } = await apiPrivate.post<TimesheetMutationPayload>(
    `api/v1/timesheets/${id}/reject`,
    body,
  );
  return { ...data, tasks: data.tasks ?? [] };
}

export async function postTimesheetValidateWeek(
  body: ValidateTimesheetWeekBodyDto,
): Promise<TimesheetWeekValidationResultDto> {
  const { data } = await apiPrivate.post<
    TimesheetWeekValidationResultDto & { entries?: TimesheetDto[] }
  >("api/v1/timesheets/validate-week", body);
  return normalizeWeekValidation(data);
}

export async function postTimesheetClientValidate(
  body: ClientValidateTimesheetsBodyDto,
): Promise<TimesheetClientValidationResultDto> {
  const { data } = await apiPrivate.post<
    TimesheetClientValidationResultDto & { entries?: TimesheetDto[] }
  >("api/v1/timesheets/client-validate", body);
  return normalizeClientValidation(data);
}

export async function getTimesheetDailyChecks(
  query: TimesheetDailyCheckListQueryDto,
): Promise<TimesheetDailyCheckDto[]> {
  const { data } = await apiPrivate.get<
    TimesheetDailyCheckDto[] | TimesheetDailyCheckDto[]
  >("api/v1/timesheets/daily-checks", { params: query });
  return normalizeChecks(data);
}

export async function postTimesheetDailyChecksRun(
  body: RunTimesheetDailyChecksBodyDto,
): Promise<TimesheetDailyCheckRunResultDto> {
  const { data } = await apiPrivate.post<TimesheetDailyCheckRunResultDto>(
    "api/v1/timesheets/daily-checks/run",
    body,
  );
  return data;
}