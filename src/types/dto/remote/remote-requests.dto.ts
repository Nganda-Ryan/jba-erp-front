import type { LeaveDecisionBodyDto } from "@/types/dto/leave/leave-requests.dto";

export type RemoteRequestStatus =
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "CANCELLED";

export type RemoteRequestDto = {
  id: string;
  userId: string;
  type: "REMOTE";
  startDate: string;
  endDate: string;
  status: RemoteRequestStatus;
  decidedByUserId: string | null;
  decidedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateRemoteRequestBodyDto = {
  startDate: string;
  endDate?: string;
};

export type RemoteDecisionBodyDto = LeaveDecisionBodyDto;
