/** Contrats alignés sur OpenAPI `Leave requests` (core-api). */

export type LeaveRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type LeaveRequestDto = {
  id: string;
  userId: string;
  requesterName?: string | null;
  type: "LEAVE";
  startDate: string;
  endDate: string;
  status: LeaveRequestStatus;
  decidedByUserId: string | null;
  decidedByName?: string | null;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
  projectId?: string | null;
  assignedToUserId?: string;
  assignmentLevel?: "PM" | "POLE";
  canDecide?: boolean;
  canForward?: boolean;
};

export type LeaveRequestListQueryDto = {
  userId?: string;
  status?: LeaveRequestStatus | string;
  from?: string;
  to?: string;
};

export type LeaveRequestListResponseDto = {
  items: LeaveRequestDto[];
};

export type CreateLeaveRequestBodyDto = {
  startDate: string;
  endDate: string;
  userId?: string;
  projectId?: string;
  /** Motif de dérogation au préavis (ASS_ADMIN / GERANT). */
  noticeOverrideReason?: string;
};

export type PatchLeaveRequestBodyDto = {
  startDate?: string;
  endDate?: string;
};

export type LeaveDecisionBodyDto = {
  decision: "APPROVED" | "REJECTED";
  startDate?: string;
  endDate?: string;
};
