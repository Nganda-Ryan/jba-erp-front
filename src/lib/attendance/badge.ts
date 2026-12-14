import type { AttendanceStatusDto } from "@/types/dto/attendance/attendance.dto";

/** Maps API attendance statuses onto the shared domain badge catalogue. */
export function attendanceBadgeCode(status: AttendanceStatusDto): string {
  if (status === "ABSENT_JUSTIFIED") return "JUSTIFIED";
  if (status === "ABSENT_UNJUSTIFIED") return "UNJUSTIFIED";
  return status;
}
