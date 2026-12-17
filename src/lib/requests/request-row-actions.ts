import type { RequestDto } from "@/types/dto/requests/requests.dto";

/** Team table: approve/reject only when the API computed `canDecide`. */
export function canShowTeamRequestDecideActions(row: RequestDto): boolean {
  if (row.type === "ABSENCE") return false;
  return row.canDecide === true;
}

/** Escalate from PM to pole lead when the API computed `canForward`. */
export function canShowTeamRequestForwardActions(row: RequestDto): boolean {
  if (row.type === "ABSENCE") return false;
  return row.canForward === true;
}
