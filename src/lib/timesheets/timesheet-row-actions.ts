import { t } from "@/i18n/t";
import type { ProjectDto } from "@/types/dto/projects/projects.dto";
import type { TimesheetDto } from "@/types/dto/timesheets/timesheets.dto";

export function isStaffingProject(
  project: Pick<ProjectDto, "type"> | undefined,
): boolean {
  return project?.type === "STAFFING";
}

const EDITABLE_STATUSES = new Set(["DRAFT", "REJECTED"]);

export function canEditOwnTimesheetEntry(
  entry: TimesheetDto,
  currentUserId: string,
): boolean {
  return entry.userId === currentUserId && EDITABLE_STATUSES.has(entry.status);
}

export function canSubmitOwnTimesheetEntry(
  entry: TimesheetDto,
  currentUserId: string,
): boolean {
  return entry.userId === currentUserId && EDITABLE_STATUSES.has(entry.status);
}

export function canValidateTimesheetEntry(
  entry: TimesheetDto,
  currentUserId: string,
  project: Pick<ProjectDto, "type" | "pmUserId"> | undefined,
): boolean {
  if (entry.status !== "SUBMITTED") return false;
  if (entry.userId === currentUserId) return false;
  if (!project) return false;
  return project.pmUserId === currentUserId;
}

export function timesheetValidateLabel(
  project: Pick<ProjectDto, "type"> | undefined,
): string {
  return isStaffingProject(project)
    ? t("timesheets.validateClientLine")
    : t("timesheets.validateLine");
}

export function canRejectTimesheetEntry(
  entry: TimesheetDto,
  currentUserId: string,
  project: Pick<ProjectDto, "type" | "pmUserId"> | undefined,
): boolean {
  return canValidateTimesheetEntry(entry, currentUserId, project);
}