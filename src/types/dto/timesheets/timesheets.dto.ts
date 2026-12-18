/** Contrats alignés sur OpenAPI `Timesheets` (core-api / @jba/shared-contracts). */

import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export const TIMESHEET_STATUSES = [
  "DRAFT",
  "SUBMITTED",
  "VALIDATED",
  "REJECTED",
] as const;

export const TIMESHEET_TASK_STATUSES = ["IN_PROGRESS", "DONE"] as const;

export const TIMESHEET_CHECK_STATUSES = [
  "MISSING",
  "INCOMPLETE",
  "COMPLETE",
] as const;

export type TimesheetStatusDto = (typeof TIMESHEET_STATUSES)[number];
export type TimesheetTaskStatusDto = (typeof TIMESHEET_TASK_STATUSES)[number];
export type TimesheetCheckStatusDto = (typeof TIMESHEET_CHECK_STATUSES)[number];

export type TimesheetTaskDto = {
  id: string;
  timesheetId: string;
  taskId: string | null;
  taskTitle: string | null;
  hours: number;
  status: TimesheetTaskStatusDto;
  createdAt: string;
  updatedAt: string;
};

export type TimesheetDto = {
  id: string;
  userId: string;
  userFullName: string | null;
  projectId: string;
  projectName: string | null;
  projectType: "STAFFING" | "FIXED_PRICE" | "INTERNAL_SAAS" | null;
  projectPmUserId: string | null;
  workDate: string;
  status: TimesheetStatusDto;
  rejectionReason: string | null;
  validatedByPmId: string | null;
  validatedAt: string | null;
  /** Set only for STAFFING (régie) projects; always null in API for other project types. */
  clientValidatedAt: string | null;
  totalHours: number;
  tasks: TimesheetTaskDto[];
  createdAt: string;
  updatedAt: string;
};

/** @deprecated Alias historique — préférer `TimesheetDto`. */
export type TimesheetEntryDto = TimesheetDto;

export type TimesheetListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  userId?: string;
  projectId?: string;
  taskId?: string;
  status?: TimesheetStatusDto;
  taskStatus?: TimesheetTaskStatusDto;
  from?: string;
  to?: string;
};

export type TimesheetSelfListQueryDto = Omit<TimesheetListQueryDto, "userId">;

export type TimesheetListProjectDto = {
  id: string;
  name: string;
  type: "STAFFING" | "FIXED_PRICE" | "INTERNAL_SAAS";
  pmUserId: string;
};

export type TimesheetListResponseDto = {
  items: TimesheetDto[];
  projects: TimesheetListProjectDto[];
  meta: PaginationMetaDto;
};

export type CreateTimesheetTaskBodyDto = {
  taskId?: string | null;
  hours: number;
  status?: TimesheetTaskStatusDto;
};

export type CreateTimesheetBodyDto = {
  projectId: string;
  workDate: string;
  tasks: CreateTimesheetTaskBodyDto[];
};

/** @deprecated */
export type CreateTimesheetEntryBodyDto = CreateTimesheetBodyDto;

export type PatchTimesheetBodyDto = {
  workDate?: string;
  tasks?: CreateTimesheetTaskBodyDto[];
};

/** @deprecated */
export type PatchTimesheetEntryBodyDto = PatchTimesheetBodyDto;

export type SubmitTimesheetPeriodBodyDto = {
  from: string;
  to: string;
};

export type RejectTimesheetBodyDto = {
  reason: string;
};

/** @deprecated */
export type RejectTimesheetEntryBodyDto = RejectTimesheetBodyDto;

export type ValidateTimesheetWeekBodyDto = {
  userId: string;
  weekStart: string;
};

export type ClientValidateTimesheetsBodyDto = {
  projectId: string;
  month: string;
};

export type TimesheetSubmitResultDto = {
  submittedCount: number;
  timesheets: TimesheetDto[];
};

export type TimesheetWeekValidationResultDto = {
  userId: string;
  weekStart: string;
  weekEnd: string;
  validatedCount: number;
  timesheets: TimesheetDto[];
};

export type TimesheetClientValidationResultDto = {
  projectId: string;
  month: string;
  validatedCount: number;
  timesheets: TimesheetDto[];
};

export type TimesheetDailyCheckDto = {
  id: string;
  userId: string;
  userFullName: string | null;
  workDate: string;
  capacityHours: number;
  hoursAtControl: number;
  statusAtControl: TimesheetCheckStatusDto;
  checkedAt: string;
};

export type TimesheetDailyCheckListQueryDto = {
  userId?: string;
  from: string;
  to: string;
};

export type RunTimesheetDailyChecksBodyDto = {
  workDate?: string;
};

export type TimesheetDailyCheckRunResultDto = {
  checks: TimesheetDailyCheckDto[];
  createdCount: number;
};