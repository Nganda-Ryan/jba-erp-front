"use client";

import { useCallback, useMemo, useState, type ReactNode } from "react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { Eye, FileText, Paperclip, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";

import { GenericDocumentUploader } from "@/components/storage/GenericDocumentUploader";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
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
import { cn } from "@/lib/utils";
import { ONBOARDING_ATTACHMENT_ENTITY_TYPE } from "@/lib/onboarding/onboarding-attachments";
import { ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE } from "@/lib/storage/attachment-entity-types";
import {
  DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
  PDF_ONLY_UPLOAD_ACCEPT,
} from "@/lib/storage/document-upload-accept";
import { openAttachmentFile } from "@/lib/storage/open-attachment-file";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

type OnboardingFileTableRow = {
  id: string;
  fileName: string;
  displayLabel: string;
  category: string;
  signedAt: string | null;
  attachmentId: string | null;
};

type DeleteDocumentTarget = {
  attachmentId: string;
  displayLabel: string;
};

function OnboardingDocumentIconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          disabled={disabled}
          aria-label={label}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function PeopleOnboardingTab({
  user,
  className,
}: {
  user: Pick<UserResponseDto, "userId" | "allowedActions">;
  className?: string;
}) {
  const canManage = canPerform(USER_SHEET_ACTION.onboardingManage, user.allowedActions ?? []);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadFileNameOverride, setUploadFileNameOverride] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<DeleteDocumentTarget | null>(null);

  const openUploader = useCallback((fileNameOverride?: string) => {
    setUploadFileNameOverride(fileNameOverride ?? null);
    setUploadOpen(true);
  }, []);

  const attachmentsQuery = useAttachmentList(
    ONBOARDING_ATTACHMENT_ENTITY_TYPE,
    user.userId,
  );

  const deleteAttachment = useAttachmentDelete(
    ONBOARDING_ATTACHMENT_ENTITY_TYPE,
    user.userId,
  );
  const signedUrl = useAttachmentSignedUrl();

  const tableRows = useMemo((): OnboardingFileTableRow[] => {
    const items = attachmentsQuery.data?.error ? [] : attachmentsQuery.data?.data?.items ?? [];
    return items.map((item) => ({
      id: item.id,
      fileName: item.fileName,
      displayLabel: item.fileName,
      category: t("people.onboarding.categoryDocument"),
      signedAt: item.createdAt,
      attachmentId: item.id,
    }));
  }, [attachmentsQuery.data]);

  const refetchAttachments = useCallback(() => {
    void attachmentsQuery.refetch();
  }, [attachmentsQuery]);

  const viewDocument = useCallback(
    async (attachmentId: string) => {
      const res = await signedUrl.mutateAsync(attachmentId);
      if (res.error || !res.data?.url) {
        toast.error(getApiErrorMessage(res, t("people.onboarding.documentViewError")));
        return;
      }
      openAttachmentFile(res.data.url);
    },
    [signedUrl],
  );

  const confirmDeleteDocument = useCallback(async () => {
    if (!deleteTarget) return;
    const res = await deleteAttachment.mutateAsync(deleteTarget.attachmentId);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("people.onboarding.documentDeleteError")));
      return;
    }
    toast.success(t("people.onboarding.documentDeleted"));
    setDeleteTarget(null);
    refetchAttachments();
  }, [deleteAttachment, deleteTarget, refetchAttachments]);

  const documentActionsBusy =
    signedUrl.isPending || deleteAttachment.isPending;

  const columns = useMemo<TableColumn<OnboardingFileTableRow>[]>(
    () => [
      {
        key: "displayLabel",
        label: t("people.onboarding.table.file"),
        priority: "high",
        render: (_value, row) => (
          <span className="inline-flex min-w-0 items-center gap-2">
            <FileText size={16} className="shrink-0 text-muted-foreground" aria-hidden />
            <span className="truncate font-medium">{row.displayLabel}</span>
          </span>
        ),
      },
      {
        key: "category",
        label: t("people.onboarding.table.category"),
        priority: "medium",
      },
      {
        key: "signedAt",
        label: t("people.onboarding.table.status"),
        priority: "high",
        render: (_value, row) =>
          row.signedAt ? (
            <span className="text-sm text-foreground">
              {format(new Date(row.signedAt), "d MMM yyyy", { locale: fr })}
            </span>
          ) : (
            <Badge className="border-transparent bg-jba-orange/15 text-jba-orange">
              {t("people.onboarding.docPending")}
            </Badge>
          ),
      },
      {
        key: "actions",
        label: "",
        priority: "low",
        render: (_value, row) => {
          const hasFile = Boolean(row.attachmentId);
          if (!hasFile && !canManage) return null;
          return (
            <div
              className="flex justify-end gap-0.5"
              onClick={(event) => event.stopPropagation()}
            >
              {hasFile ? (
                <OnboardingDocumentIconButton
                  label={t("people.onboarding.viewDocument")}
                  disabled={documentActionsBusy}
                  onClick={() => void viewDocument(row.attachmentId!)}
                >
                  <Eye size={16} aria-hidden className="text-muted-foreground" />
                </OnboardingDocumentIconButton>
              ) : null}
              {canManage ? (
                <OnboardingDocumentIconButton
                  label={t("people.onboarding.uploadRow")}
                  disabled={documentActionsBusy}
                  onClick={() => openUploader(row.fileName)}
                >
                  <Upload size={16} aria-hidden className="text-muted-foreground" />
                </OnboardingDocumentIconButton>
              ) : null}
              {hasFile && canManage ? (
                <OnboardingDocumentIconButton
                  label={t("people.onboarding.deleteDocument")}
                  disabled={documentActionsBusy}
                  onClick={() =>
                    setDeleteTarget({
                      attachmentId: row.attachmentId!,
                      displayLabel: row.displayLabel,
                    })
                  }
                >
                  <Trash2 size={16} aria-hidden className="text-destructive" />
                </OnboardingDocumentIconButton>
              ) : null}
            </div>
          );
        },
      },
    ],
    [canManage, documentActionsBusy, openUploader, viewDocument],
  );

  if (attachmentsQuery.data?.error) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {getApiErrorMessage(attachmentsQuery.data, t("people.onboarding.documentViewError"))}
      </p>
    );
  }

  return (
    <div
      className={cn("flex min-h-0 flex-col gap-3", className)}
      aria-busy={attachmentsQuery.isPending}
    >
      {attachmentsQuery.isPending ? (
        <p className="sr-only">{t("people.onboarding.loading")}</p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={tableRows}
        keyField="id"
        isLoading={attachmentsQuery.isPending}
        searchKey={["displayLabel", "fileName", "category"]}
        searchPlaceholder={t("people.onboarding.table.search")}
        headerActions={
          canManage ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon"
                  variant="outline"
                  disabled={attachmentsQuery.isPending}
                  aria-label={t("people.onboarding.attachOther")}
                  onClick={() => openUploader()}
                >
                  <Paperclip size={16} aria-hidden />
                </Button>
              </TooltipTrigger>
              <TooltipContent>{t("people.onboarding.attachOther")}</TooltipContent>
            </Tooltip>
          ) : null
        }
      />
      <ConfirmDialog
        open={deleteTarget != null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("people.onboarding.deleteDocumentConfirmTitle")}
        description={t(
          "people.onboarding.deleteDocumentConfirmDescription",
          undefined,
          { name: deleteTarget?.displayLabel ?? "" },
        )}
        confirmLabel={t("people.onboarding.deleteDocument")}
        confirmVariant="destructive"
        pending={deleteAttachment.isPending}
        onConfirm={() => void confirmDeleteDocument()}
      />
      {uploadOpen ? (
        <GenericDocumentUploader
          open
          entityType={ONBOARDING_ATTACHMENT_ENTITY_TYPE}
          entityId={user.userId}
          entityTypesWithoutDocumentType={ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE}
          allowCustomFileName
          fileNameOverride={uploadFileNameOverride}
          maxFileCount={1}
          maxFileSizeBytes={DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES}
          accept={PDF_ONLY_UPLOAD_ACCEPT}
          onOpenChange={setUploadOpen}
          onUploaded={() => refetchAttachments()}
        />
      ) : null}
    </div>
  );
}