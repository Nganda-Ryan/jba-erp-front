"use client";

import {
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  deleteAttachmentAction,
  getAttachmentSignedUrlAction,
  listAttachmentsAction,
  listMyPoleDocumentsAction,
  replaceAttachmentAction,
  uploadAttachmentAction,
} from "@/actions/attachments.actions";
import type {
  AttachmentDto,
  AttachmentListQueryDto,
} from "@/types/dto/attachments/attachments.dto";

const attachmentsRootKey = ["attachments"] as const;
export const myPoleDocumentsQueryKey = ["me", "pole-documents"] as const;

function listQueryKey(entityType: string, entityId: string) {
  return [...attachmentsRootKey, "list", entityType, entityId] as const;
}

function invalidateAttachments(
  queryClient: QueryClient,
  entityType: string,
  entityId: string,
) {
  void queryClient.invalidateQueries({
    queryKey: listQueryKey(entityType, entityId),
  });
  void queryClient.invalidateQueries({ queryKey: [...myPoleDocumentsQueryKey] });
  if (entityType === "EXPENSE" || entityType === "EXPENSE_DOCUMENT") {
    void queryClient.invalidateQueries({ queryKey: ["expenses"] });
  }
}

export function useMyPoleDocuments() {
  return useQuery({
    queryKey: myPoleDocumentsQueryKey,
    queryFn: () => listMyPoleDocumentsAction(),
    staleTime: 30_000,
  });
}

export function useAttachmentLists(
  entityTypes: readonly string[],
  entityId: string,
) {
  return useQueries({
    queries: entityTypes.map((entityType) => ({
      queryKey: listQueryKey(entityType, entityId),
      queryFn: () =>
        listAttachmentsAction({
          entityType,
          entityId,
          page: 1,
          limit: 100,
        }),
      enabled: Boolean(entityType && entityId),
      staleTime: 30_000,
    })),
  });
}

export function useAttachmentList(
  entityType: string,
  entityId: string,
  enabled = true,
) {
  const query: AttachmentListQueryDto = {
    entityType,
    entityId,
    page: 1,
    limit: 100,
  };
  return useQuery({
    queryKey: listQueryKey(entityType, entityId),
    queryFn: () => listAttachmentsAction(query),
    enabled: enabled && Boolean(entityType && entityId),
  });
}

export function useAttachmentUpload(entityType: string, entityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { fileName: string; file: File }) => {
      const formData = new FormData();
      formData.append("file", input.file);
      return uploadAttachmentAction(
        entityType,
        entityId,
        input.fileName,
        formData,
      );
    },
    onSuccess: async (res) => {
      if (!res.error) invalidateAttachments(queryClient, entityType, entityId);
    },
  });
}

export function useAttachmentUploadTo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      entityType: string;
      entityId: string;
      fileName: string;
      file: File;
    }) => {
      const formData = new FormData();
      formData.append("file", input.file);
      return uploadAttachmentAction(
        input.entityType,
        input.entityId,
        input.fileName,
        formData,
      );
    },
    onSuccess: async (res, input) => {
      if (!res.error) {
        invalidateAttachments(queryClient, input.entityType, input.entityId);
      }
    },
  });
}

export function useAttachmentReplace(entityType: string, entityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: { id: string; fileName?: string; file: File }) => {
      const formData = new FormData();
      formData.append("file", input.file);
      return replaceAttachmentAction({
        id: input.id,
        fileName: input.fileName,
        formData,
      });
    },
    onSuccess: async (res) => {
      if (!res.error) invalidateAttachments(queryClient, entityType, entityId);
    },
  });
}

export function useAttachmentDelete(entityType: string, entityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (attachmentId: string) => deleteAttachmentAction(attachmentId),
    onSuccess: async (res) => {
      if (!res.error) {
        await queryClient.invalidateQueries({ queryKey: attachmentsRootKey });
        await queryClient.invalidateQueries({
          queryKey: listQueryKey(entityType, entityId),
        });
        await queryClient.invalidateQueries({ queryKey: [...myPoleDocumentsQueryKey] });
        if (entityType === "EXPENSE" || entityType === "EXPENSE_DOCUMENT") {
          await queryClient.invalidateQueries({ queryKey: ["expenses"] });
        }
      }
    },
  });
}

export function useAttachmentSignedUrl() {
  return useMutation({
    mutationFn: (attachmentId: string) => getAttachmentSignedUrlAction(attachmentId),
  });
}

export type { AttachmentDto };