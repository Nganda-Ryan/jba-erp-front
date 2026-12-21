"use client";

import { useState } from "react";
import { Eye, FileText, Paperclip, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { DetailCard } from "@/components/cards/detail-ui";
import { ProjectDocumentListSkeleton } from "@/components/features/projects/ProjectDocumentListSkeleton";
import { GenericDocumentUploader } from "@/components/storage/GenericDocumentUploader";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  useAttachmentDelete,
  useAttachmentList,
  useAttachmentSignedUrl,
} from "@/hooks/useAttachments";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { openAttachmentFile } from "@/lib/storage/open-attachment-file";
import {
  ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE,
  ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE,
} from "@/lib/storage/attachment-entity-types";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

/** Documents partagés du pôle (`COMPETENCY_POLE` + `poleId`). */
export function PoleEntityDocuments({
  poleId,
  canWrite = false,
  enabled = true,
  titleOverride,
  items: itemsProp,
}: {
  poleId: string;
  canWrite?: boolean;
  enabled?: boolean;
  titleOverride?: string;
  items?: AttachmentDto[];
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDto | null>(null);

  const listQuery = useAttachmentList(
    ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE,
    poleId,
    enabled && itemsProp === undefined,
  );
  const deleteAttachment = useAttachmentDelete(
    ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE,
    poleId,
  );
  const signedUrl = useAttachmentSignedUrl();

  const items = itemsProp ?? (listQuery.data?.error ? [] : (listQuery.data?.data?.items ?? []));
  const isLoading = itemsProp === undefined && listQuery.isPending;
  const listFailed = itemsProp === undefined && (Boolean(listQuery.data?.error) || listQuery.isError);
  const busy = signedUrl.isPending || deleteAttachment.isPending;

  async function openFile(attachmentId: string) {
    const res = await signedUrl.mutateAsync(attachmentId);
    if (res.error || !res.data?.url) {
      toast.error(getApiErrorMessage(res, t("org.poles.documents.viewError")));
      return;
    }
    void openAttachmentFile(res.data.url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("org.poles.documents.deleteError")));
      return;
    }
    toast.success(t("org.poles.documents.deleted"));
    setDeleteTarget(null);
  }

  return (
    <>
      <DetailCard
        title={titleOverride ?? t("org.poles.documents.cardTitle")}
        icon={Paperclip}
        contentLayout="list"
        action={
          canWrite ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setUploadOpen(true)}
            >
              <Upload className="size-4" aria-hidden />
              {t("org.poles.documents.add")}
            </Button>
          ) : undefined
        }
      >
        {isLoading ? (
          <div role="status" aria-label={t("layout.loading")}>
            <ProjectDocumentListSkeleton />
          </div>
        ) : listFailed ? (
          <p className="text-sm text-destructive" role="alert">
            {getApiErrorMessage(listQuery.data, t("errors.poles.documents.load"))}
          </p>
        ) : items.length === 0 ? (
          <EmptyStatePanel message={t("org.poles.documents.empty")} />
        ) : (
          <ul className="grid gap-2 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-sm"
              >
                <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{item.fileName}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.originalFilename}</p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={busy}
                    aria-label={t("org.poles.documents.view")}
                    onClick={() => void openFile(item.id)}
                  >
                    <Eye className="size-4 text-muted-foreground" aria-hidden />
                  </Button>
                  {canWrite ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={busy}
                      aria-label={t("org.poles.documents.delete")}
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
      </DetailCard>

      {uploadOpen ? (
        <GenericDocumentUploader
          open
          onOpenChange={setUploadOpen}
          entityType={ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE}
          entityId={poleId}
          entityTypesWithoutDocumentType={ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE}
          allowCustomFileName
          maxFileCount={3}
        />
      ) : null}

      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("org.poles.documents.deleteTitle")}
        description={t("org.poles.documents.deleteDescription")}
        confirmLabel={t("org.poles.documents.deleteConfirm")}
        confirmVariant="destructive"
        pending={deleteAttachment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
