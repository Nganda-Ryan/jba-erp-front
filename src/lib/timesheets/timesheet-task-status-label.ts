import { t } from "@/i18n/t";
import type { TimesheetTaskStatusDto } from "@/types/dto/timesheets/timesheets.dto";

export function timesheetTaskStatusLabel(status: TimesheetTaskStatusDto): string {
  if (status === "DONE") return t("timesheets.taskStatus.done");
  return t("timesheets.taskStatus.inProgress");
}