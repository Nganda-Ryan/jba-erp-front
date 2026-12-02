"use server";

import { handleApi } from "@/lib/api/handle-api";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  getAbsence,
  getAbsences,
  postAbsence,
  postAbsenceCancel,
  postAbsenceJustification,
} from "@/services/absence/absences.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  AbsenceDto,
  AbsenceListQueryDto,
  AbsenceListResponseDto,
  CreateAbsenceBodyDto,
} from "@/types/dto/absence/absences.dto";

export async function findAllAbsencesAction(
  query?: AbsenceListQueryDto,
): Promise<ApiResponse<AbsenceListResponseDto>> {
  return handleApi(() => getAbsences(query));
}

export async function findOneAbsenceAction(
  id: string,
): Promise<ApiResponse<AbsenceDto>> {
  return handleApi(() => getAbsence(id));
}

export async function createAbsenceAction(
  body: CreateAbsenceBodyDto,
): Promise<ApiResponse<AbsenceDto>> {
  return handleApi(() => postAbsence(body));
}

export async function cancelAbsenceAction(
  id: string,
): Promise<ApiResponse<AbsenceDto>> {
  return handleApi(() => postAbsenceCancel(id));
}

export async function uploadAbsenceJustificationAction(
  id: string,
  formData: FormData,
): Promise<ApiResponse<AbsenceDto>> {
  const file = formData.get("document");
  if (!file || typeof file === "string") {
    return {
      error: true,
      code: ErrorCode.VALIDATION_ERROR,
      detail: "Fichier requis.",
      data: null,
    };
  }
  const blob = file as Blob;
  const name =
    "name" in file && typeof (file as File).name === "string"
      ? (file as File).name
      : "justificatif.pdf";
  return handleApi(() => postAbsenceJustification(id, blob, name));
}
