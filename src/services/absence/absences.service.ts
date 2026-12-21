import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  AbsenceDto,
  AbsenceJustificationBinaryDto,
  AbsenceListQueryDto,
  AbsenceListResponseDto,
  CreateAbsenceBodyDto,
} from "@/types/dto/absence/absences.dto";

function extensionFromContentType(contentType: string): string {
  const base = contentType.split(";")[0]?.trim().toLowerCase() ?? "";
  if (base === "application/pdf") return "pdf";
  if (base === "image/jpeg") return "jpg";
  if (base === "image/png") return "png";
  return "bin";
}

export async function getAbsences(
  query?: AbsenceListQueryDto,
): Promise<AbsenceListResponseDto> {
  const { data } = await apiPrivate.get<AbsenceListResponseDto>(
    "api/v1/absences",
    {
      params: {
        page: query?.page,
        limit: query?.limit,
        order: query?.order,
        userId: query?.userId,
        status: query?.status,
      },
    },
  );
  return {
    items: data.items ?? [],
    meta: data.meta,
  };
}

export async function getAbsence(id: string): Promise<AbsenceDto> {
  const { data } = await apiPrivate.get<AbsenceDto>(`api/v1/absences/${id}`);
  return data;
}

export async function postAbsence(
  body: CreateAbsenceBodyDto,
): Promise<AbsenceDto> {
  const payload: CreateAbsenceBodyDto = {
    startDate: body.startDate,
  };
  if (body.endDate) payload.endDate = body.endDate;
  if (body.startTime) payload.startTime = body.startTime;
  if (body.endTime) payload.endTime = body.endTime;
  if (body.userId) payload.userId = body.userId;
  if (body.projectId) payload.projectId = body.projectId;
  const { data } = await apiPrivate.post<AbsenceDto>(
    "api/v1/absences",
    payload,
  );
  return data;
}

export async function postAbsenceCancel(id: string): Promise<AbsenceDto> {
  const { data } = await apiPrivate.post<AbsenceDto>(
    `api/v1/absences/${id}/cancel`,
  );
  return data;
}

export async function postAbsenceJustification(
  id: string,
  file: Blob,
  filename: string,
): Promise<AbsenceDto> {
  const form = new FormData();
  form.append("document", file, filename);
  const { data } = await apiPrivate.post<AbsenceDto>(
    `api/v1/absences/${id}/justification`,
    form,
  );
  return data;
}

export async function getAbsenceJustification(
  id: string,
): Promise<AbsenceJustificationBinaryDto> {
  const response = await apiPrivate.get<ArrayBuffer>(
    `api/v1/absences/${id}/justification`,
    { responseType: "arraybuffer" },
  );
  const header = response.headers["content-type"];
  const contentType =
    typeof header === "string" && header.length > 0
      ? header.split(";")[0]!.trim()
      : "application/octet-stream";
  return {
    buffer: Buffer.from(response.data),
    contentType,
    filename: `justificatif-absence-${id}.${extensionFromContentType(contentType)}`,
  };
}

export const absencesService = {
  findAll: getAbsences,
  findOne: getAbsence,
  create: postAbsence,
  cancel: postAbsenceCancel,
  uploadJustification: postAbsenceJustification,
  downloadJustification: getAbsenceJustification,
};
