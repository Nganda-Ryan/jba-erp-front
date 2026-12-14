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
  ATTACHMENT_ENTITY_TYPE_PROJECT,
  ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE,
  LEGACY_PROJECT_FILE_NAME_LABEL_KEYS,
} from "@/lib/storage/attachment-entity-types";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

function logicalNameLabel(fileName: string): string {
  const key = LEGACY_PROJECT_FILE_NAME_LABEL_KEYS[fileName];
  return key ? t(key) : fileName;
}

/** Documents généraux du projet (`PROJECT` + `projectId`), pas les pièces des jalons (`PROJECT_GATE.*`). */
export function ProjectEntityDocuments({
  projectId,
  canWrite,
}: {
  projectId: string;
  canWrite: boolean;
}) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<AttachmentDto | null>(null);

  const listQuery = useAttachmentList(ATTACHMENT_ENTITY_TYPE_PROJECT, projectId);
  const deleteAttachment = useAttachmentDelete(ATTACHMENT_ENTITY_TYPE_PROJECT, projectId);
  const signedUrl = useAttachmentSignedUrl();

  const items = listQuery.data?.error ? [] : (listQuery.data?.data?.items ?? []);
  const isLoading = listQuery.isPending;
  const busy = signedUrl.isPending || deleteAttachment.isPending;

  async function openFile(attachmentId: string) {
    const res = await signedUrl.mutateAsync(attachmentId);
    if (res.error || !res.data?.url) {
      toast.error(getApiErrorMessage(res, t("projects.documents.viewError")));
      return;
    }
    void openAttachmentFile(res.data.url);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.id);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("projects.documents.deleteError")));
      return;
    }
    toast.success(t("projects.documents.deleted"));
    setDeleteTarget(null);
  }

  return (
    <>
      <DetailCard
        title={t("projects.documents.cardTitle")}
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
              {t("projects.documents.add")}
            </Button>
          ) : undefined
        }
      >
        {isLoading ? (
          <div role="status" aria-label={t("projects.documents.loading")}>
            <ProjectDocumentListSkeleton />
          </div>
        ) : items.length === 0 ? (
          <EmptyStatePanel message={t("projects.documents.empty")} />
        ) : (
          <ul className="space-y-2">
            {items.map((item) => (
              <li
                key={item.id}
                className="flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-sm"
              >
                <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{logicalNameLabel(item.fileName)}</p>
                  <p className="truncate text-xs text-muted-foreground">{item.originalFilename}</p>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-8"
                    disabled={busy}
                    aria-label={t("projects.documents.view")}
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
                      aria-label={t("projects.documents.delete")}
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
          entityType={ATTACHMENT_ENTITY_TYPE_PROJECT}
          entityId={projectId}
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
        title={t("projects.documents.deleteTitle")}
        description={t("projects.documents.deleteDescription")}
        confirmLabel={t("projects.documents.delete")}
        confirmVariant="destructive"
        pending={deleteAttachment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}