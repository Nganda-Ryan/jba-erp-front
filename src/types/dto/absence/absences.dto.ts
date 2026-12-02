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
  startDate: string;
  endDate: string;
  status: AbsenceStatus;
  justificationDueAt: string;
  justificationState: AbsenceJustificationState;
  justificationUploadedAt: string | null;
  createdAt: string;
  updatedAt: string;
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
  userId?: string;
};

export type AbsenceJustificationBinaryDto = {
  buffer: Buffer;
  contentType: string;
  filename: string;
};
