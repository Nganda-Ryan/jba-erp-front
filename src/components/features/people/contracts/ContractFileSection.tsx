"use client";

import { useState } from "react";
import { Download, FileText, Paperclip, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useAttachmentDelete,
  useAttachmentList,
  useAttachmentSignedUrl,
} from "@/hooks/useAttachments";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ATTACHMENT_ENTITY_TYPE_EMPLOYMENT_CONTRACT } from "@/lib/storage/attachment-entity-types";
import { openAttachmentFile } from "@/lib/storage/open-attachment-file";
import { formatShortDate } from "@/lib/utils";

type DeleteFileTarget = {
  attachmentId: string;
  fileName: string;
};

export function ContractFileSection({
  contractId,
  canAttach,
  onAttach,
}: {
  contractId: string;
  canAttach: boolean;
  onAttach: () => void;
}) {
  const [deleteTarget, setDeleteTarget] = useState<DeleteFileTarget | null>(null);
  const files = useAttachmentList(ATTACHMENT_ENTITY_TYPE_EMPLOYMENT_CONTRACT, contractId, true);
  const deleteAttachment = useAttachmentDelete(
    ATTACHMENT_ENTITY_TYPE_EMPLOYMENT_CONTRACT,
    contractId,
  );
  const signedUrl = useAttachmentSignedUrl();
  const items = files.data?.error ? [] : files.data?.data?.items ?? [];
  const actionsBusy = signedUrl.isPending || deleteAttachment.isPending;

  async function openFile(id: string) {
    const res = await signedUrl.mutateAsync(id);
    if (res.error || !res.data?.url) {
      toast.error(getApiErrorMessage(res, t("people.contracts.fileOpenError")));
      return;
    }
    openAttachmentFile(res.data.url);
  }

  async function confirmDeleteFile() {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.attachmentId);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("people.contracts.fileDeleteError")));
      return;
    }
    toast.success(t("people.contracts.fileDeleted"));
    setDeleteTarget(null);
  }

  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-muted-foreground">
          {t("people.contracts.document")}
        </h3>
        {canAttach ? (
          <Button type="button" size="sm" variant="ghost" onClick={onAttach}>
            <Paperclip className="size-3.5" aria-hidden />
            {t("people.contracts.attach")}
          </Button>
        ) : null}
      </div>
      {items.length === 0 ? (
        <EmptyStatePanel message={t("people.contracts.fileEmpty")} />
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-sm"
            >
              <FileText className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{item.fileName}</p>
                {item.createdAt ? (
                  <p className="text-xs text-muted-foreground">
                    {formatShortDate(item.createdAt.slice(0, 10))}
                  </p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      disabled={actionsBusy}
                      aria-label={t("people.contracts.download")}
                      onClick={() => void openFile(item.id)}
                    >
                      <Download className="size-4 text-muted-foreground" aria-hidden />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>{t("people.contracts.download")}</TooltipContent>
                </Tooltip>
                {canAttach ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        className="size-8"
                        disabled={actionsBusy}
                        aria-label={t("people.contracts.deleteFile")}
                        onClick={() =>
                          setDeleteTarget({ attachmentId: item.id, fileName: item.fileName })
                        }
                      >
                        <Trash2 className="size-4 text-destructive" aria-hidden />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{t("people.contracts.deleteFile")}</TooltipContent>
                  </Tooltip>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("people.contracts.deleteFileConfirmTitle")}
        description={t("people.contracts.deleteFileConfirmDescription", undefined, {
          name: deleteTarget?.fileName ?? "",
        })}
        confirmLabel={t("people.contracts.deleteFile")}
        confirmVariant="destructive"
        pending={deleteAttachment.isPending}
        onConfirm={() => void confirmDeleteFile()}
      />
    </section>
  );
}