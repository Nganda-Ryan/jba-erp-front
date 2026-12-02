import type { DomainStatusCode } from "@/lib/attendance/status";
import type { LeaveRequestStatus } from "@/types/dto/leave/leave-requests.dto";

/** Mappe le statut API vers un code badge connu. */
export function toLeaveDomainStatus(
  status: LeaveRequestStatus | string,
): DomainStatusCode | string {
  return status;
}
