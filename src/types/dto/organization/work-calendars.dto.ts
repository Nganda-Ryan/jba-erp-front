/** Contrats alignés sur OpenAPI `work-calendars` / `holidays` (core-api). */

export type WeekdayCode =
  | "MON"
  | "TUE"
  | "WED"
  | "THU"
  | "FRI"
  | "SAT"
  | "SUN";

export type WorkCalendarDto = {
  id: string;
  code: string;
  name: string;
  timezone: string;
  workingDays: WeekdayCode[];
  createdAt: string;
  updatedAt: string;
};

export type CreateWorkCalendarBodyDto = {
  code: string;
  name: string;
  timezone: string;
  workingDays: WeekdayCode[];
};

export type PatchWorkCalendarBodyDto = {
  code?: string;
  name?: string;
  timezone?: string;
  workingDays?: WeekdayCode[];
};

export type CalendarHolidayDto = {
  id: string;
  calendarId: string;
  holidayDate: string;
  label: string;
  /** `true` = rattrapage (jour travaillé exceptionnel), `false` = férié. */
  isWorkingOverride: boolean;
  createdAt: string;
};

export type CreateCalendarHolidayBodyDto = {
  holidayDate: string;
  label: string;
  isWorkingOverride: boolean;
};

export type PatchCalendarHolidayBodyDto = {
  holidayDate?: string;
  label?: string;
  isWorkingOverride?: boolean;
};

export const WEEKDAY_ORDER: readonly WeekdayCode[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
  "SUN",
] as const;

export const DEFAULT_WORKING_DAYS: readonly WeekdayCode[] = [
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
] as const;
