"use client";

import { Eye, FileText, Paperclip } from "lucide-react";
import { toast } from "sonner";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { DetailCard } from "@/components/cards/detail-ui";
import { ProjectDocumentListSkeleton } from "@/components/features/projects/ProjectDocumentListSkeleton";
import { Button } from "@/components/ui/button";
import { useAttachmentList, useAttachmentSignedUrl } from "@/hooks/useAttachments";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { openAttachmentFile } from "@/lib/storage/open-attachment-file";
import { ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE } from "@/lib/storage/attachment-entity-types";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

/** Lecture seule : documents partagés du pôle. */
export function PoleEntityDocuments({
  poleId,
  enabled = true,
  titleOverride,
  items: itemsProp,
}: {
  poleId: string;
  enabled?: boolean;
  titleOverride?: string;
  items?: AttachmentDto[];
}) {
  const listQuery = useAttachmentList(
    ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE,
    poleId,
    enabled && itemsProp === undefined,
  );
  const signedUrl = useAttachmentSignedUrl();

  const items = itemsProp ?? (listQuery.data?.error ? [] : (listQuery.data?.data?.items ?? []));
  const isLoading = itemsProp === undefined && listQuery.isPending;
  const listFailed = itemsProp === undefined && (Boolean(listQuery.data?.error) || listQuery.isError);

  async function openFile(attachmentId: string) {
    const res = await signedUrl.mutateAsync(attachmentId);
    if (res.error || !res.data?.url) {
      toast.error(getApiErrorMessage(res, t("org.poles.documents.viewError")));
      return;
    }
    void openAttachmentFile(res.data.url);
  }

  return (
    <DetailCard
      title={titleOverride ?? t("org.poles.documents.cardTitle")}
      icon={Paperclip}
      contentLayout="list"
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
        <ul className="space-y-2">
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
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                disabled={signedUrl.isPending}
                aria-label={t("org.poles.documents.view")}
                onClick={() => void openFile(item.id)}
              >
                <Eye className="size-4 text-muted-foreground" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </DetailCard>
  );
}
