/** Contrats alignés sur OpenAPI daily / monthly timesheets (core-api). */

import type { PaginationMetaDto } from "@/types/dto/users/users.dto";
import type { TimesheetListProjectDto } from "@/types/dto/timesheets/timesheets.dto";

export const DAILY_ACTIVITY_STATUSES = ["SUBMITTED", "VALIDATED", "REJECTED"] as const;
export const MONTHLY_DAY_KINDS = [
  "WORK",
  "LEAVE",
  "ABSENCE",
  "HOLIDAY",
  "OFF",
  "MISSING",
  "INCOMPLETE",
] as const;

export type DailyActivityStatusDto = (typeof DAILY_ACTIVITY_STATUSES)[number];
export type MonthlyDayKindDto = (typeof MONTHLY_DAY_KINDS)[number];

export type DailyActivityDto = {
  id: string;
  dailyTimesheetId: string;
  userId: string;
  userFullName: string | null;
  projectId: string;
  projectName: string | null;
  projectType: "STAFFING" | "FIXED_PRICE" | "INTERNAL_SAAS" | null;
  projectPmUserId: string | null;
  taskId: string | null;
  taskTitle: string | null;
  workDate: string;
  startTime: string;
  endTime: string;
  hours: number;
  descriptionHtml: string;
  status: DailyActivityStatusDto;
  rejectionReason: string | null;
  validatedByPmId: string | null;
  validatedAt: string | null;
  clientValidatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type LoggableTaskDto = {
  id: string;
  title: string;
  projectId: string;
  projectName: string;
};

export type DailyTimesheetDto = {
  id: string;
  userId: string;
  userFullName: string | null;
  workDate: string;
  totalHours: number;
  locked: boolean;
  activities: DailyActivityDto[];
  loggableTasks?: LoggableTaskDto[];
  createdAt: string;
  updatedAt: string;
};

export type PutDailyActivityBodyDto = {
  id?: string;
  taskId: string;
  startTime: string;
  endTime: string;
  descriptionHtml: string;
};

export type PutDailyTimesheetBodyDto = {
  activities: PutDailyActivityBodyDto[];
};

export type DailyTimesheetListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  userId?: string;
  projectId?: string;
  status?: DailyActivityStatusDto;
  from?: string;
  to?: string;
};

export type DailyTimesheetSelfListQueryDto = Omit<
  DailyTimesheetListQueryDto,
  "userId" | "projectId" | "status"
>;

export type DailyTimesheetListResponseDto = {
  items: DailyTimesheetDto[];
  projects: TimesheetListProjectDto[];
  meta: PaginationMetaDto;
};

export type DailyActivityListQueryDto = DailyTimesheetListQueryDto;

export type TimesheetListCollaboratorDto = {
  id: string;
  fullName: string | null;
};

export type DailyActivityListResponseDto = {
  items: DailyActivityDto[];
  projects: TimesheetListProjectDto[];
  collaborators: TimesheetListCollaboratorDto[];
  meta: PaginationMetaDto;
};

export type ValidateDailyActivityWeekBodyDto = {
  userId: string;
  weekStart: string;
};

export type DailyActivityWeekValidationResultDto = {
  userId: string;
  weekStart: string;
  weekEnd: string;
  validatedCount: number;
  activities: DailyActivityDto[];
};

export type MonthlyTimesheetDayDto = {
  id: string;
  workDate: string;
  kind: MonthlyDayKindDto;
  workedHours: number;
  expectedHours: number;
  leaveLabel: string | null;
  absenceLabel: string | null;
};

export type MonthlyTimesheetDto = {
  id: string;
  userId: string;
  userFullName: string | null;
  month: string;
  workedHours: number;
  expectedHours: number;
  leaveDays: number;
  absenceDays: number;
  missingDays: number;
  incompleteDays: number;
  generatedAt: string;
  generatedByUserId: string | null;
  days?: MonthlyTimesheetDayDto[];
  createdAt: string;
  updatedAt: string;
};

export type MonthlyTimesheetListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  userId?: string;
  month?: string;
};

export type MonthlyTimesheetListResponseDto = {
  items: MonthlyTimesheetDto[];
  meta: PaginationMetaDto;
};

export type GenerateMonthlyTimesheetsBodyDto = {
  month: string;
};

export type GenerateMonthlyTimesheetsResultDto = {
  month: string;
  generatedCount: number;
  missingDayCount: number;
  incompleteDayCount: number;
  timesheets: MonthlyTimesheetDto[];
};
