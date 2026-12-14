"use server";

import { handleApi } from "@/lib/api/handle-api";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  deleteAttachment,
  getAttachmentEntityTypes,
  getAttachmentSignedUrl,
  getAttachments,
  patchAttachment,
  postAttachment,
} from "@/services/attachments/attachments.service";
import type { AttachmentListQueryDto } from "@/types/dto/attachments/attachments.dto";
import type { ApiResponse } from "@/types/api-response";
import type {
  AttachmentDto,
  AttachmentEntityTypeDto,
  AttachmentListResponseDto,
  AttachmentSignedUrlDto,
} from "@/types/dto/attachments/attachments.dto";

export async function listAttachmentEntityTypesAction(): Promise<
  ApiResponse<AttachmentEntityTypeDto[]>
> {
  return handleApi(() => getAttachmentEntityTypes());
}

export async function listAttachmentsAction(
  query: AttachmentListQueryDto,
): Promise<ApiResponse<AttachmentListResponseDto>> {
  return handleApi(() => getAttachments(query));
}

export async function uploadAttachmentAction(
  entityType: string,
  entityId: string,
  fileName: string,
  formData: FormData,
): Promise<ApiResponse<AttachmentDto>> {
  const file = formData.get("file");
  if (!file || typeof file === "string") {
    return {
      error: true,
      code: ErrorCode.VALIDATION_ERROR,
      detail: "Fichier requis.",
      data: null,
    };
  }
  const blob = file as Blob;
  const originalFilename =
    "name" in file && typeof (file as File).name === "string"
      ? (file as File).name
      : fileName;
  return handleApi(() =>
    postAttachment({ entityType, entityId, fileName }, blob, originalFilename),
  );
}

export async function getAttachmentSignedUrlAction(
  attachmentId: string,
): Promise<ApiResponse<AttachmentSignedUrlDto>> {
  return handleApi(() => getAttachmentSignedUrl(attachmentId));
}

export async function deleteAttachmentAction(
  attachmentId: string,
): Promise<ApiResponse<{ id: string }>> {
  return handleApi(() => deleteAttachment(attachmentId));
}

export async function replaceAttachmentAction(input: {
  id: string;
  fileName?: string;
  formData: FormData;
}): Promise<ApiResponse<AttachmentDto>> {
  const file = input.formData.get("file");
  if (!file || typeof file === "string") {
    return {
      error: true,
      code: ErrorCode.VALIDATION_ERROR,
      detail: "Fichier requis.",
      data: null,
    };
  }
  const blob = file as Blob;
  const originalFilename =
    "name" in file && typeof (file as File).name === "string"
      ? (file as File).name
      : "piece-jointe";
  return handleApi(() =>
    patchAttachment(input.id, blob, originalFilename, input.fileName),
  );
}