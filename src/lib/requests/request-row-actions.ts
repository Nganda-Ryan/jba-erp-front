import type { RequestDto } from "@/types/dto/requests/requests.dto";

/** Team table: approve/reject when the API says so, or N+1 scope on the session. */
export function canShowTeamRequestDecideActions(
  row: RequestDto,
  ledUserIds: readonly string[],
): boolean {
  if (row.type === "ABSENCE") return false;
  if (row.status !== "PENDING") return false;
  if (typeof row.canDecide === "boolean") return row.canDecide;
  return ledUserIds.includes(row.userId);
}