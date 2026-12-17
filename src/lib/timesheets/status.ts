import type { DomainStatusCode } from "@/lib/attendance/status";
import type { TimesheetCheckStatusDto, TimesheetStatusDto } from "@/types/dto/timesheets/timesheets.dto";

export function toTimesheetDomainStatus(
  status: TimesheetStatusDto,
): DomainStatusCode {
  if (status === "REJECTED") return "TIMESHEET_REJECTED";
  if (status === "DRAFT") return "DRAFT";
  return status;
}

export function toDailyCheckDomainStatus(
  status: TimesheetCheckStatusDto,
): DomainStatusCode {
  if (status === "MISSING") return "EMPTY";
  return status;
}