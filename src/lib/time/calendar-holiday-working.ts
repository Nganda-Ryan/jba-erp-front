import type {
  CalendarHolidayDto,
  WeekdayCode,
} from "@/types/dto/organization/work-calendars.dto";

const UTC_WEEKDAYS: readonly WeekdayCode[] = [
  "SUN",
  "MON",
  "TUE",
  "WED",
  "THU",
  "FRI",
  "SAT",
];

export function weekdayOfIsoDate(isoDate: string): WeekdayCode | null {
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3) return null;
  const [year, month, day] = parts;
  const jsDay = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return UTC_WEEKDAYS[jsDay] ?? null;
}

export function isWorkingCivilDate(input: {
  date: string;
  workingDays: readonly WeekdayCode[];
  holiday?: CalendarHolidayDto | null;
}): boolean {
  if (input.holiday?.isWorkingOverride === true) return true;
  if (input.holiday?.isWorkingOverride === false) return false;
  const weekday = weekdayOfIsoDate(input.date);
  return weekday != null && input.workingDays.includes(weekday);
}