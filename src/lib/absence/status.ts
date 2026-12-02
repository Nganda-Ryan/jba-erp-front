import type { DomainStatusCode } from "@/lib/attendance/status";
import type { AbsenceStatus } from "@/types/dto/absence/absences.dto";

/** Mappe le statut API vers un code badge connu. */
export function toAbsenceDomainStatus(
  status: AbsenceStatus | string,
): DomainStatusCode | string {
  return status;
}
