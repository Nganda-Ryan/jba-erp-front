import { t } from "@/i18n/t";
import type { FrMessageKey } from "@/i18n/fr";
import type { AttendanceStatusDto } from "@/types/dto/attendance/attendance.dto";
import { attendanceBadgeCode } from "@/lib/attendance/badge";
import {
  domainStatusDefinition,
  isDomainStatusCode,
} from "@/lib/attendance/status";

/** Libellé affichage / filtre, aligné sur `DomainStatusBadge`. */
export function attendanceStatusLabel(status: AttendanceStatusDto): string {
  const code = attendanceBadgeCode(status);
  if (isDomainStatusCode(code)) {
    return t(domainStatusDefinition(code).labelKey as FrMessageKey);
  }
  return status;
}