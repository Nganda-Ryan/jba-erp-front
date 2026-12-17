import type { LeaveDecisionBodyDto } from "@/types/dto/leave/leave-requests.dto";

export type RemoteRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type RemoteRequestDto = {
  id: string;
  userId: string;
  requesterName?: string | null;
  type: "REMOTE";
  startDate: string;
  endDate: string;
  status: RemoteRequestStatus;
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

export type CreateRemoteRequestBodyDto = {
  startDate: string;
  endDate?: string;
  projectId?: string;
};

export type RemoteDecisionBodyDto = LeaveDecisionBodyDto;
