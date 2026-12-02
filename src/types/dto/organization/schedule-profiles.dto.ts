/** Contrats alignés sur `GET /api/v1/schedule-profiles/:id`. */

export type WeekdayCode =
  | "MON"
  | "TUE"
  | "WED"
  | "THU"
  | "FRI"
  | "SAT"
  | "SUN";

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
  remotePlanDeadlineDay: string;
  leaveMinNoticeDays: number;
};
