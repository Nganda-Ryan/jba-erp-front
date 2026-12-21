import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

/** Contrats alignés sur les routes agrégées `GET /api/v1/requests[/me]`. */
export const REQUEST_TYPES = ["LEAVE", "ABSENCE", "REMOTE"] as const;
export const REQUEST_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "CANCELLED",
  "DECLARED",
  "JUSTIFIED",
  "UNJUSTIFIED",
] as const;

export type RequestTypeDto = (typeof REQUEST_TYPES)[number];
export type RequestStatusDto = (typeof REQUEST_STATUSES)[number];
export type RequestDecisionStatusDto =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";
export type RequestAbsenceStatusDto =
  | "DECLARED"
  | "JUSTIFIED"
  | "UNJUSTIFIED"
  | "CANCELLED";

type RequestBaseDto = {
  id: string;
  userId: string;
  requesterName?: string | null;
  startDate: string;
  endDate: string;
  startTime?: string | null;
  endTime?: string | null;
  decidedByUserId: string | null;
  decidedByName?: string | null;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
  projectId?: string | null;
  assignedToUserId?: string;
  assignmentLevel?: "PM" | "POLE";
  /** Team list: server-computed approve/reject for this row. */
  canDecide?: boolean;
  canForward?: boolean;
};

/** Union discriminée : le type détermine les statuts possibles de la demande. */
export type RequestDto =
  | (RequestBaseDto & {
      type: "LEAVE";
      status: RequestDecisionStatusDto;
    })
  | (RequestBaseDto & {
      type: "REMOTE";
      status: RequestDecisionStatusDto;
    })
  | (RequestBaseDto & {
      type: "ABSENCE";
      status: RequestAbsenceStatusDto;
      hasJustificationAttached?: boolean;
    });

export type RequestListMode = "self" | "team";

export type RequestListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  type?: RequestTypeDto;
  status?: RequestStatusDto;
  from?: string;
  to?: string;
  /** Server-side text search (requests tab only). */
  q?: string;
};

export type RequestListResponseDto = {
  items: RequestDto[];
  meta: PaginationMetaDto;
};
