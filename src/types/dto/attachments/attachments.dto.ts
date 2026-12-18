/** Contrats alignés sur `@jba/shared-contracts` (core-api). */

export type AttachmentDto = {
  id: string;
  entityType: string;
  entityId: string;
  fileName: string;
  originalFilename: string;
  mimeType: string;
  sizeBytes: number;
  uploadedBy: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AttachmentEntityTypeDto = {
  code: string;
  name: string;
};

export type AttachmentListQueryDto = {
  entityType: string;
  entityId: string;
  page?: number;
  limit?: number;
};

export type AttachmentListResponseDto = {
  items: AttachmentDto[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
};

export type UploadAttachmentInputDto = {
  entityType: string;
  entityId: string;
  fileName: string;
};

export type AttachmentSignedUrlDto = {
  url: string;
  expiresAt: string;
  contentType: string;
  filename: string;
};

export type MyPoleDocumentsDto = {
  pole: { id: string; name: string } | null;
  canWrite: boolean;
  items: AttachmentDto[];
};
