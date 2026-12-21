import type { DailyActivityDto } from "@/types/dto/timesheets/daily-timesheets.dto";

/**
 * Le chef de projet (ou référent régie) valide / rejette les activités
 * soumises par un collaborateur de son projet.
 */
export function canReviewDailyActivity(
  activity: Pick<DailyActivityDto, "status" | "userId" | "projectPmUserId">,
  currentUserId: string,
  canWrite: boolean,
): boolean {
  if (!canWrite) return false;
  if (activity.status !== "SUBMITTED") return false;
  if (!currentUserId || activity.userId === currentUserId) return false;
  return activity.projectPmUserId === currentUserId;
}
