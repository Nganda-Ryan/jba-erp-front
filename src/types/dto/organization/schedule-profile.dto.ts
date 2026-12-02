/** Aligné sur `scheduleProfileSchema` (GET /api/v1/schedule-profiles). */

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
  remoteBlockedWeekdaysJson: string[];
  remoteBlockOnClientDemo: boolean;
  remotePingSlaMin: number;
  remotePlanDeadlineDay: string;
  /** Préavis congés en jours (défaut API / métier : 14). */
  leaveMinNoticeDays?: number;
};