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
  ATTACHMENT_ENTITY_TYPE_EXPENSE,
  ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE,
} from "@/lib/storage/attachment-entity-types";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

export function ExpenseAttachmentsSection({
  expenseId,
  canManage,
}: {
  expenseId: string;
  canManage: boolean;
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDto | null>(null);
  const listQuery = useAttachmentList(ATTACHMENT_ENTITY_TYPE_EXPENSE, expenseId, true);
  const deleteAttachment = useAttachmentDelete(ATTACHMENT_ENTITY_TYPE_EXPENSE, expenseId);
  const signedUrl = useAttachmentSignedUrl();

  const items = listQuery.data?.error ? [] : (listQuery.data?.data?.items ?? []);
  const listFailed = Boolean(listQuery.data?.error) || listQuery.isError;
  const busy = signedUrl.isPending || deleteAttachment.isPending;

  async function openFile(attachmentId: string) {
    const res = await signedUrl.mutateAsync(attachmentId);
    if (res.error || !res.data?.url) {
      toast.error(
        getApiErrorMessage(res, t("expenses.detail.openAttachmentError")),
      );
      return;
    }
    void openAttachmentFile(res.data.url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.id);
    if (res.error) {
      toast.error(
        getApiErrorMessage(res, t("expenses.detail.attachmentDeleteError")),
      );
      return;
    }
    toast.success(t("expenses.detail.attachmentDeleted"));
    setDeleteTarget(null);
  }

  return (
    <>
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <Paperclip className="size-4 text-muted-foreground" aria-hidden />
            {t("expenses.detail.attachmentsTitle")}
          </h3>
          {canManage ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="size-4" aria-hidden />
              {t("expenses.detail.addAttachment")}
            </Button>
          ) : null}
        </div>
        {!canManage ? (
          <p className="text-xs text-muted-foreground">
            {t("expenses.detail.attachmentsReadOnly")}
          </p>
        ) : null}

        {listQuery.isPending ? (
          <div
            className="grid grid-cols-1 gap-2 sm:grid-cols-2"
            role="status"
            aria-label={t("expenses.detail.attachmentsLoading")}
          >
            <Skeleton className="h-16 w-full rounded-lg" />
            <Skeleton className="h-16 w-full rounded-lg" />
          </div>
        ) : listFailed ? (
          <p className="text-sm text-destructive" role="alert">
            {t("expenses.detail.attachmentsLoadError")}
          </p>
        ) : items.length === 0 ? (
          <EmptyStatePanel message={t("expenses.detail.attachmentsEmpty")} />
        ) : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 flex-col gap-2 rounded-lg border border-border/70 bg-muted/40 p-2.5 text-sm"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <FileText
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 font-normal leading-snug">
                      {item.fileName}
                    </p>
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
                    aria-label={t("expenses.detail.viewAttachment")}
                    disabled={busy}
                    onClick={() => void openFile(item.id)}
                  >
                    <Eye className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                  {canManage ? (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      aria-label={t("expenses.detail.deleteAttachment")}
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
          entityType={ATTACHMENT_ENTITY_TYPE_EXPENSE}
          entityId={expenseId}
          entityTypesWithoutDocumentType={ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE}
          allowCustomFileName
          maxFileCount={5}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("expenses.detail.deleteAttachmentTitle")}
        description={t(
          "expenses.detail.deleteAttachmentDescription",
          undefined,
          { name: deleteTarget?.fileName ?? "" },
        )}
        confirmLabel={t("expenses.detail.deleteAttachmentConfirm")}
        confirmVariant="destructive"
        pending={deleteAttachment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
