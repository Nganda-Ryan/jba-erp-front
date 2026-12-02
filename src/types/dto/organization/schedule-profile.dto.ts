/** Aligné sur OpenAPI `schedule-profiles` (core-api). */

import type { WeekdayCode } from "@/types/dto/organization/work-calendars.dto";

export type ScheduleProfileDto = {
  id: string;
  name: string;
  calendarId: string;
  workStart: string;
  lunchStart: string;
  lunchEnd: string;
  workEnd: string;
  presenceDeadline: string;
  n1CheckTime: string;
  pmoTimesheetCheckTime: string;
  remoteMaxDaysWeek: number;
  remoteBlockedWeekdaysJson: WeekdayCode[];
  remoteBlockOnClientDemo: boolean;
  remotePingSlaMin: number;
  remotePlanDeadlineDay: WeekdayCode;
  leaveMinNoticeDays: number;
  /** Présent seulement si l’API l’expose. */
  assignmentCount?: number;
};

export type CreateScheduleProfileBodyDto = {
  name: string;
  calendarId: string;
  workStart?: string;
  lunchStart?: string;
  lunchEnd?: string;
  workEnd?: string;
  presenceDeadline?: string;
  n1CheckTime?: string;
  pmoTimesheetCheckTime?: string;
  remoteMaxDaysWeek?: number;
  remoteBlockedWeekdaysJson?: WeekdayCode[];
  remoteBlockOnClientDemo?: boolean;
  remotePingSlaMin?: number;
  remotePlanDeadlineDay?: WeekdayCode;
  leaveMinNoticeDays?: number;
};

export type PatchScheduleProfileBodyDto = Partial<CreateScheduleProfileBodyDto>;

export const DEFAULT_SCHEDULE_PROFILE_VALUES = {
  workStart: "08:00",
  lunchStart: "13:00",
  lunchEnd: "14:00",
  workEnd: "17:00",
  presenceDeadline: "09:30",
  n1CheckTime: "09:45",
  pmoTimesheetCheckTime: "10:00",
  remoteMaxDaysWeek: 2,
  remoteBlockedWeekdaysJson: ["MON"] as WeekdayCode[],
  remoteBlockOnClientDemo: true,
  remotePingSlaMin: 15,
  remotePlanDeadlineDay: "FRI" as WeekdayCode,
  leaveMinNoticeDays: 14,
} as const;
