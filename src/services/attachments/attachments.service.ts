import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  AttachmentDto,
  AttachmentEntityTypeDto,
  AttachmentListQueryDto,
  AttachmentListResponseDto,
  AttachmentSignedUrlDto,
  MyPoleDocumentsDto,
  UploadAttachmentInputDto,
} from "@/types/dto/attachments/attachments.dto";

export async function getAttachmentEntityTypes(): Promise<AttachmentEntityTypeDto[]> {
  const { data } = await apiPrivate.get<{ items: AttachmentEntityTypeDto[] }>(
    "api/v1/attachments/entity-types",
  );
  return data.items;
}

export async function getMyPoleDocuments(): Promise<MyPoleDocumentsDto> {
  const { data } = await apiPrivate.get<MyPoleDocumentsDto>("api/v1/me/pole-documents");
  return data;
}

export async function getAttachments(
  query: AttachmentListQueryDto,
): Promise<AttachmentListResponseDto> {
  const { data } = await apiPrivate.get<AttachmentListResponseDto>("api/v1/attachments", {
    params: {
      entityType: query.entityType,
      entityId: query.entityId,
      page: query.page,
      limit: query.limit,
    },
  });
  return data;
}

const MIME_BY_EXTENSION: Record<string, string> = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  txt: "text/plain",
  csv: "text/csv",
};

function mimeForUpload(file: Blob, originalFilename: string): string {
  const declared = file.type.trim().toLowerCase();
  if (declared === "image/jpg") return "image/jpeg";
  if (declared === "application/x-pdf") return "application/pdf";
  if (declared && declared !== "application/octet-stream") return declared;
  const ext = originalFilename.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXTENSION[ext] ?? declared;
}

function filePart(file: Blob, originalFilename: string): Blob {
  const type = mimeForUpload(file, originalFilename);
  if (!type || file.type === type) return file;
  return new Blob([file], { type });
}

function logicalFileName(value: string): string {
  return value.trim().slice(0, 100);
}

export async function postAttachment(
  input: UploadAttachmentInputDto,
  file: Blob,
  originalFilename: string,
): Promise<AttachmentDto> {
  const form = new FormData();
  form.append("entityType", input.entityType);
  form.append("entityId", input.entityId);
  form.append("fileName", logicalFileName(input.fileName));
  form.append("file", filePart(file, originalFilename), originalFilename);
  const { data } = await apiPrivate.post<AttachmentDto>("api/v1/attachments", form);
  return data;
}

export async function patchAttachment(
  id: string,
  file: Blob,
  originalFilename: string,
  fileName?: string,
): Promise<AttachmentDto> {
  const form = new FormData();
  if (fileName) form.append("fileName", logicalFileName(fileName));
  form.append("file", filePart(file, originalFilename), originalFilename);
  const { data } = await apiPrivate.patch<AttachmentDto>(
    `api/v1/attachments/${id}`,
    form,
  );
  return data;
}

export async function deleteAttachment(id: string): Promise<{ id: string }> {
  const { data } = await apiPrivate.delete<{ id: string }>(`api/v1/attachments/${id}`);
  return data;
}

export async function getAttachmentSignedUrl(id: string): Promise<AttachmentSignedUrlDto> {
  const { data } = await apiPrivate.get<AttachmentSignedUrlDto>(
    `api/v1/attachments/${id}/url`,
  );
  return data;
}