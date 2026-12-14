"use client";

import { useState } from "react";
import { Eye, FileText, Paperclip, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { GenericDocumentUploader } from "@/components/storage/GenericDocumentUploader";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAttachmentDelete,
  useAttachmentList,
  useAttachmentSignedUrl,
} from "@/hooks/useAttachments";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { openAttachmentFile } from "@/lib/storage/open-attachment-file";
import {
  ATTACHMENT_ENTITY_TYPE_TASK,
  ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE,
} from "@/lib/storage/attachment-entity-types";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

export function TaskEntityDocuments({
  taskId,
  canWrite,
  enabled = true,
}: {
  taskId: string;
  canWrite: boolean;
  enabled?: boolean;
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDto | null>(null);

  const listQuery = useAttachmentList(ATTACHMENT_ENTITY_TYPE_TASK, taskId, enabled);
  const deleteAttachment = useAttachmentDelete(ATTACHMENT_ENTITY_TYPE_TASK, taskId);
  const signedUrl = useAttachmentSignedUrl();

  const items = listQuery.data?.error ? [] : (listQuery.data?.data?.items ?? []);
  const isLoading = listQuery.isPending;
  const listFailed = Boolean(listQuery.data?.error) || listQuery.isError;
  const busy = signedUrl.isPending || deleteAttachment.isPending;

  async function openFile(attachmentId: string) {
    const res = await signedUrl.mutateAsync(attachmentId);
    if (res.error || !res.data?.url) {
      toast.error(getApiErrorMessage(res, t("projects.tasks.documents.viewError")));
      return;
    }
    void openAttachmentFile(res.data.url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("projects.tasks.documents.deleteError")));
      return;
    }
    toast.success(t("projects.tasks.documents.deleted"));
    setDeleteTarget(null);
  }

  return (
    <>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-medium text-foreground">
            <Paperclip className="size-4 text-muted-foreground" aria-hidden />
            {t("projects.tasks.documents.cardTitle")}
          </h3>
          {canWrite ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="size-4" aria-hidden />
              {t("projects.tasks.documents.add")}
            </Button>
          ) : null}
        </div>

        {isLoading ? (
          <div
            className="grid grid-cols-2 gap-2"
            role="status"
            aria-label={t("projects.tasks.documents.loading")}
          >
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        ) : listFailed ? (
          <p className="text-sm text-destructive" role="alert">
            {t("projects.tasks.documents.loadError")}
          </p>
        ) : items.length === 0 ? (
          <EmptyStatePanel message={t("projects.tasks.documents.empty")} />
        ) : (
          <ul className="grid grid-cols-2 gap-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 flex-col gap-2 rounded-lg border border-border/70 bg-muted/40 p-2.5 text-sm"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-normal leading-snug">{item.fileName}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {item.originalFilename}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end gap-0.5">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="size-8"
                    aria-label={t("projects.tasks.documents.view")}
                    disabled={busy}
                    onClick={() => void openFile(item.id)}
                  >
                    <Eye className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                  {canWrite ? (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      aria-label={t("projects.tasks.documents.delete")}
                      disabled={busy}
                      onClick={() => setDeleteTarget(item)}
                    >
                      <Trash2 className="size-4 text-destructive" aria-hidden />
                    </Button>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {uploadOpen ? (
        <GenericDocumentUploader
          open={uploadOpen}
          onOpenChange={setUploadOpen}
          entityType={ATTACHMENT_ENTITY_TYPE_TASK}
          entityId={taskId}
          entityTypesWithoutDocumentType={ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE}
          allowCustomFileName
          maxFileCount={5}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(next) => {
          if (!next) setDeleteTarget(null);
        }}
        title={t("projects.tasks.documents.deleteTitle")}
        description={t("projects.tasks.documents.deleteDescription")}
        confirmLabel={t("projects.tasks.documents.delete")}
        confirmVariant="destructive"
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}