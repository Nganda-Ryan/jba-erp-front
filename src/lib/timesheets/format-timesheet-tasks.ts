import { t } from "@/i18n/t";
import type { TimesheetTaskDto } from "@/types/dto/timesheets/timesheets.dto";

export function timesheetTaskLineLabel(line: TimesheetTaskDto): string {
  return line.taskTitle?.trim() || t("timesheets.taskUnset");
}

export function formatTimesheetTasksSummary(tasks: TimesheetTaskDto[]): string {
  if (tasks.length === 0) return t("timesheets.tasksEmpty");

  const titles = tasks.map((line) => timesheetTaskLineLabel(line));
  if (titles.length === 1) return titles[0]!;

  const first = titles[0]!;
  const rest = titles.length - 1;
  return t("timesheets.tasksSummary").replace("{first}", first).replace("{count}", String(rest));
}