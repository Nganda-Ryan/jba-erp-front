import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

/** Contrats alignés sur OpenAPI `Absences` (core-api / ERP-29). */

export type AbsenceStatus =
  | "DECLARED"
  | "JUSTIFIED"
  | "UNJUSTIFIED"
  | "CANCELLED";

export type AbsenceJustificationState = "RECEIVED" | "AWAITING";

export type AbsenceDto = {
  id: string;
  userId: string;
  requesterName?: string | null;
  startDate: string;
  endDate: string;
  startTime: string | null;
  endTime: string | null;
  status: AbsenceStatus;
  justificationDueAt: string;
  justificationState: AbsenceJustificationState;
  justificationUploadedAt: string | null;
  hasJustificationAttached: boolean;
  createdAt: string;
  updatedAt: string;
  assignedToUserId?: string;
  /** Présent surtout à la création (déclaration avant l’heure limite). */
  notifiedOnTime?: boolean;
};

export type AbsenceListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  userId?: string;
  status?: AbsenceStatus | string;
};

export type AbsenceListResponseDto = {
  items: AbsenceDto[];
  meta: PaginationMetaDto;
};

export type CreateAbsenceBodyDto = {
  startDate: string;
  endDate?: string;
  startTime?: string;
  endTime?: string;
  userId?: string;
  projectId?: string;
};

export type AbsenceJustificationBinaryDto = {
  buffer: Buffer;
  contentType: string;
  filename: string;
};
