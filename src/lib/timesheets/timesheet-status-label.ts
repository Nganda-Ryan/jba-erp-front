import { t } from "@/i18n/t";
import type { FrMessageKey } from "@/i18n/fr";
import { toTimesheetDomainStatus } from "@/lib/timesheets/status";
import type { TimesheetStatusDto } from "@/types/dto/timesheets/timesheets.dto";

export function timesheetStatusLabel(status: TimesheetStatusDto): string {
  const code = toTimesheetDomainStatus(status);
  const key = `status.${code}` as FrMessageKey;
  return t(key);
}