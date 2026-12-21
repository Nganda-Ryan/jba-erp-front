"use client";

import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useDropzone, type Accept, type FileRejection } from "react-dropzone";
import { Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";

import { Combobox, type Option } from "@/components/ui/combobox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAttachmentReplace, useAttachmentUpload } from "@/hooks/useAttachments";
import { useCan } from "@/hooks/useCan";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { usesDomainAttachmentAccess } from "@/lib/storage/attachment-entity-types";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  DEFAULT_DOCUMENT_UPLOAD_ACCEPT,
  DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
} from "@/lib/storage/document-upload-accept";
import { formatUploadByteSize } from "@/lib/storage/format-upload-byte-size";
import { cn } from "@/lib/utils";
import type { AttachmentDto } from "@/types/dto/attachments/attachments.dto";

export type DocumentTypeOption = {
  value: string;
  label: string;
  keywords?: string[];
};

export type GenericDocumentUploaderProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  entityType: string;
  entityId: string;
  /**
   * When `entityType` is listed here, the document-type field is not shown.
   * Use `allowCustomFileName`, `fileNameOverride`, or `initialTypeCode` for the API `fileName`.
   */
  entityTypesWithoutDocumentType?: readonly string[];
  /** Shows a text field for the API logical name (`fileName`). */
  allowCustomFileName?: boolean;
  /**
   * API `fileName` when the name field is empty (ex. slot onboarding).
   * Does not prefill the visible input.
   */
  fileNameOverride?: string | null;
  /** Nombre maximal de fichiers sélectionnables avant envoi. */
  maxFileCount?: number;
  /** Taille maximale par fichier, en octets. */
  maxFileSizeBytes?: number;
  /** `value` = code API (`fileName`), `label` = libellé affiché. */
  fetchTypeOptions?: (search: string) => Promise<DocumentTypeOption[]>;
  /** Saisie libre du type lorsque le champ type est affiché. */
  typeMode?: "options" | "freeText";
  initialTypeCode?: string | null;
  initialTypeLabel?: string | null;
  lockType?: boolean;
  replaceAttachmentId?: string | null;
  accept?: Accept;
  onUploaded?: (attachment: AttachmentDto) => void;
  /** When several codes apply (ex. projet), the user picks the `entityType` in the dialog. */
  entityTypeOptions?: Option[];
};

function fileNameForBatchItem(baseName: string, file: File, index: number, total: number): string {
  const trimmed = baseName.trim().slice(0, 100);
  if (total <= 1) return trimmed;
  const stem = file.name.replace(/\.[^.]+$/, "").trim() || `fichier-${index + 1}`;
  const suffix = `_${stem}`.slice(0, 50);
  const merged = `${trimmed}${suffix}`;
  return merged.slice(0, 100);
}

export function GenericDocumentUploader({
  open,
  onOpenChange,
  entityType,
  entityId,
  entityTypesWithoutDocumentType = [],
  allowCustomFileName = false,
  fileNameOverride,
  maxFileCount = 1,
  maxFileSizeBytes = DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
  fetchTypeOptions,
  typeMode = "options",
  initialTypeCode,
  initialTypeLabel,
  lockType = false,
  replaceAttachmentId,
  accept = DEFAULT_DOCUMENT_UPLOAD_ACCEPT,
  onUploaded,
  entityTypeOptions,
}: GenericDocumentUploaderProps) {
  const entityTypeOptionCount = entityTypeOptions?.length ?? 0;
  const usingEntityTypeList = entityTypeOptionCount > 0;
  const showAttachmentEntityTypePicker = entityTypeOptionCount >= 2;

  const [attachmentEntityType, setAttachmentEntityType] = useState(
    () => entityTypeOptions?.[0]?.value ?? entityType,
  );
  const activeEntityType = usingEntityTypeList
    ? (attachmentEntityType || entityTypeOptions![0]!.value)
    : entityType;

  const hideDocumentType = entityTypesWithoutDocumentType.includes(activeEntityType);
  const showDocumentTypeField = !hideDocumentType && !usingEntityTypeList;
  const showFileNameField =
    allowCustomFileName && (hideDocumentType || usingEntityTypeList);
  const isReplace = Boolean(replaceAttachmentId);
  const effectiveMaxFiles = isReplace ? 1 : Math.max(1, maxFileCount);

  const [typeCode, setTypeCode] = useState(
    () => (showDocumentTypeField ? (initialTypeCode ?? "") : ""),
  );
  const [typeLabel, setTypeLabel] = useState<string | null>(
    () => (showDocumentTypeField ? (initialTypeLabel ?? null) : null),
  );
  const [fileLogicalName, setFileLogicalName] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [hydratedOpen, setHydratedOpen] = useState(open);

  if (open && !hydratedOpen) {
    setHydratedOpen(true);
    setAttachmentEntityType(entityTypeOptions?.[0]?.value ?? entityType);
    if (showDocumentTypeField && initialTypeCode) {
      setTypeCode(initialTypeCode);
      setTypeLabel(initialTypeLabel ?? null);
    }
  } else if (!open && hydratedOpen) {
    setHydratedOpen(false);
    setAttachmentEntityType(entityTypeOptions?.[0]?.value ?? entityType);
    setTypeCode("");
    setTypeLabel(null);
    setFileLogicalName("");
    setFiles([]);
  }

  const loadTypeOptions =
    open && showDocumentTypeField && typeMode === "options" && Boolean(fetchTypeOptions);
  const typeOptionsQuery = useQuery({
    queryKey: ["attachments", "document-types", activeEntityType] as const,
    queryFn: async (): Promise<Option[]> => {
      const items = await fetchTypeOptions!("");
      return items.map((item) => ({
        value: item.value,
        label: item.label,
        keywords: item.keywords,
      }));
    },
    enabled: loadTypeOptions,
  });
  const typeOptions = useMemo(
    () => typeOptionsQuery.data ?? [],
    [typeOptionsQuery.data],
  );
  const optionsLoading = loadTypeOptions && typeOptionsQuery.isPending;

  const { mutateAsync: upload, isPending: isUploading } = useAttachmentUpload(
    activeEntityType,
    entityId,
  );
  const { mutateAsync: replace, isPending: isReplacing } = useAttachmentReplace(
    activeEntityType,
    entityId,
  );

  const isBusy = isUploading || isReplacing;

  const hasType =
    typeMode === "freeText" ? typeCode.trim().length > 0 : Boolean(typeCode);

  const presetFileName = (initialTypeCode ?? typeCode).trim();
  const overrideFileName = fileNameOverride?.trim() ?? "";

  const resolvedBaseFileName = useMemo(() => {
    if (usingEntityTypeList && allowCustomFileName) {
      const typed = fileLogicalName.trim();
      if (typed) return typed;
      return overrideFileName;
    }
    if (hideDocumentType) {
      if (allowCustomFileName) {
        const typed = fileLogicalName.trim();
        if (typed) return typed;
        return overrideFileName;
      }
      return presetFileName || overrideFileName;
    }
    return typeCode.trim();
  }, [
    usingEntityTypeList,
    hideDocumentType,
    allowCustomFileName,
    fileLogicalName,
    overrideFileName,
    presetFileName,
    typeCode,
  ]);

  const filePickerEnabled = useMemo(() => {
    if (!entityId) return false;
    if (showAttachmentEntityTypePicker && !activeEntityType) return false;
    if (showDocumentTypeField && !lockType && !hasType) return false;
    return true;
  }, [
    entityId,
    showAttachmentEntityTypePicker,
    activeEntityType,
    showDocumentTypeField,
    lockType,
    hasType,
  ]);

  const metadataReady = useMemo(() => {
    if (showAttachmentEntityTypePicker && !activeEntityType) {
      return false;
    }
    if (showFileNameField) {
      return fileLogicalName.trim().length > 0 || overrideFileName.length > 0;
    }
    if (hideDocumentType) {
      if (allowCustomFileName) {
        return fileLogicalName.trim().length > 0 || overrideFileName.length > 0;
      }
      return presetFileName.length > 0 || overrideFileName.length > 0;
    }
    return lockType || hasType;
  }, [
    showAttachmentEntityTypePicker,
    activeEntityType,
    showFileNameField,
    fileLogicalName,
    overrideFileName,
    hideDocumentType,
    allowCustomFileName,
    presetFileName,
    lockType,
    hasType,
  ]);

  const domainAttachment = usesDomainAttachmentAccess(activeEntityType);
  const canStorageRead = useCan(CATALOG_PERMISSION.storageRead);
  const canStorageWrite = useCan(CATALOG_PERMISSION.storageWrite);
  const canStorageDelete = useCan(CATALOG_PERMISSION.storageDelete);
  const canSubmit =
    metadataReady &&
    files.length > 0 &&
    Boolean(entityId) &&
    (domainAttachment ||
      canStorageWrite ||
      (isReplace && (canStorageWrite || canStorageDelete))) &&
    (domainAttachment || canStorageRead || canStorageWrite);
  const slotsLeft = effectiveMaxFiles - files.length;

  const reset = useCallback(() => {
    setAttachmentEntityType(entityTypeOptions?.[0]?.value ?? entityType);
    setTypeCode("");
    setTypeLabel(null);
    setFileLogicalName("");
    setFiles([]);
  }, [entityType, entityTypeOptions]);

  const handleClose = useCallback(
    (next: boolean) => {
      if (!next) reset();
      onOpenChange(next);
    },
    [onOpenChange, reset],
  );

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length === 0) return;
      setFiles((previous) => {
        const merged = [...previous, ...accepted];
        return merged.slice(0, effectiveMaxFiles);
      });
    },
    [effectiveMaxFiles],
  );

  const onDropRejected = useCallback(
    (rejections: FileRejection[]) => {
      const tooLarge = rejections.some((rejection) =>
        rejection.errors.some((error) => error.code === "file-too-large"),
      );
      const tooMany = rejections.some((rejection) =>
        rejection.errors.some((error) => error.code === "too-many-files"),
      );
      const invalidType = rejections.some((rejection) =>
        rejection.errors.some((error) => error.code === "file-invalid-type"),
      );
      if (tooLarge) {
        toast.error(
          t("storage.documentUploader.fileTooLarge", undefined, {
            max: formatUploadByteSize(maxFileSizeBytes),
          }),
        );
        return;
      }
      if (tooMany) {
        toast.error(
          t("storage.documentUploader.maxFilesReached", undefined, {
            count: effectiveMaxFiles,
          }),
        );
        return;
      }
      if (invalidType) {
        toast.error(t("storage.documentUploader.fileTypeInvalid"));
      }
    },
    [maxFileSizeBytes, effectiveMaxFiles],
  );

  const { getRootProps, getInputProps, isDragActive, open: openFilePicker } = useDropzone({
    onDrop,
    onDropRejected,
    accept,
    maxFiles: Math.max(slotsLeft, 0),
    maxSize: maxFileSizeBytes,
    multiple: effectiveMaxFiles > 1,
    disabled: isBusy || !filePickerEnabled || slotsLeft < 1,
    noClick: true,
    noKeyboard: true,
  });

  const removeFileAt = useCallback((index: number) => {
    setFiles((previous) => previous.filter((_, itemIndex) => itemIndex !== index));
  }, []);

  const handleTypeChange = useCallback((value: string) => {
    setTypeCode(value);
    const match = typeOptions.find((option) => option.value === value);
    setTypeLabel(match?.label ?? null);
    setFiles([]);
  }, [typeOptions]);

  const handleSubmit = useCallback(async () => {
    const baseName = resolvedBaseFileName;
    if (files.length === 0 || !baseName) {
      toast.error(
        t(
          showFileNameField
            ? "storage.documentUploader.missingFileNameOrFile"
            : "storage.documentUploader.missingTypeOrFile",
        ),
      );
      return;
    }

    if (isReplace) {
      const res = await replace({
        id: replaceAttachmentId!,
        file: files[0]!,
        fileName: baseName,
      });
      if (res.error || !res.data) {
        toast.error(getApiErrorMessage(res, t("storage.documentUploader.uploadError")));
        return;
      }
      onUploaded?.(res.data);
      toast.success(t("storage.documentUploader.replaced"));
      handleClose(false);
      return;
    }

    let lastAttachment: AttachmentDto | undefined;
    for (let index = 0; index < files.length; index += 1) {
      const file = files[index]!;
      const fileName = fileNameForBatchItem(baseName, file, index, files.length);
      const res = await upload({ fileName, file });
      if (res.error || !res.data) {
        toast.error(getApiErrorMessage(res, t("storage.documentUploader.uploadError")));
        return;
      }
      lastAttachment = res.data;
      onUploaded?.(res.data);
    }

    toast.success(
      files.length > 1
        ? t("storage.documentUploader.linkedMany", undefined, { count: files.length })
        : t("storage.documentUploader.linked"),
    );
    if (lastAttachment) {
      handleClose(false);
    }
  }, [
    resolvedBaseFileName,
    files,
    showFileNameField,
    isReplace,
    replaceAttachmentId,
    replace,
    upload,
    onUploaded,
    handleClose,
  ]);

  const title = isReplace
    ? t("storage.documentUploader.titleReplace")
    : t("storage.documentUploader.titleLink");

  const description = showAttachmentEntityTypePicker
    ? t("storage.documentUploader.descriptionEntityTypeAndFileName")
    : hideDocumentType
      ? allowCustomFileName
        ? t("storage.documentUploader.descriptionFileName")
        : t("storage.documentUploader.descriptionFileOnly")
      : t("storage.documentUploader.description");

  const sizeHint = t("storage.documentUploader.maxSizeHint", undefined, {
    max: formatUploadByteSize(maxFileSizeBytes),
  });

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-md">
        <DialogHeader className="gap-2 rounded-t-xl border-b bg-muted/50 px-4 py-4 pr-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 px-4 py-4">
          {showAttachmentEntityTypePicker ? (
            <div className="space-y-1.5">
              <Label>{t("storage.documentUploader.entityTypeLabel")}</Label>
              <Combobox
                value={activeEntityType || null}
                options={entityTypeOptions ?? []}
                disabled={isBusy}
                placeholder={t("storage.documentUploader.typePlaceholder")}
                emptyMessage={t("storage.documentUploader.typeEmpty")}
                popoverClassName="z-[100020]"
                onChange={(value) => {
                  setAttachmentEntityType(value);
                  setFiles([]);
                }}
              />
            </div>
          ) : null}

          {showFileNameField ? (
            <div className="space-y-1.5">
              <Label htmlFor="document-logical-name">
                {t("storage.documentUploader.fileNameLabel")}
              </Label>
              <Input
                id="document-logical-name"
                value={fileLogicalName}
                disabled={isBusy}
                maxLength={100}
                placeholder={t("storage.documentUploader.fileNamePlaceholder")}
                onChange={(event) => {
                  setFileLogicalName(event.target.value);
                  setFiles([]);
                }}
              />
            </div>
          ) : null}

          {showDocumentTypeField ? (
            <div className="space-y-1.5">
              <Label>{t("storage.documentUploader.typeLabel")}</Label>
              {lockType ? (
                <p className="rounded-md border border-border bg-muted/30 px-3 py-2 text-sm">
                  {typeLabel ?? typeCode}
                </p>
              ) : typeMode === "freeText" ? (
                <Input
                  value={typeCode}
                  disabled={isBusy}
                  placeholder={t("storage.documentUploader.typePlaceholderFree")}
                  onChange={(event) => {
                    setTypeCode(event.target.value);
                    setFiles([]);
                  }}
                />
              ) : (
                <Combobox
                  value={typeCode || null}
                  options={typeOptions}
                  isLoading={optionsLoading}
                  disabled={isBusy}
                  placeholder={t("storage.documentUploader.typePlaceholder")}
                  emptyMessage={t("storage.documentUploader.typeEmpty")}
                  popoverClassName="z-[100020]"
                  onChange={handleTypeChange}
                />
              )}
            </div>
          ) : null}

          <div className="space-y-1.5">
            <Label>{t("storage.documentUploader.fileLabel")}</Label>
            <div
              {...getRootProps()}
              className={cn(
                "rounded-lg border border-dashed border-gray-400 px-4 py-5 text-center transition-colors",
                isDragActive && filePickerEnabled && slotsLeft > 0 && "border-primary bg-primary/5",
                (!filePickerEnabled || slotsLeft < 1) && "cursor-not-allowed opacity-60",
                filePickerEnabled &&
                  slotsLeft > 0 &&
                  !isDragActive &&
                  "border-border bg-muted/20 hover:border-primary/50",
              )}
            >
              <input {...getInputProps()} />
              <div className="mx-auto mb-2 flex size-9 items-center justify-center rounded-full bg-muted">
                <Upload className="size-4 text-muted-foreground" aria-hidden />
              </div>
              <p className="text-sm font-medium text-foreground">
                {t("storage.documentUploader.dropTitle")}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {t("storage.documentUploader.dropHint")} {sizeHint}
                {effectiveMaxFiles > 1
                  ? ` · ${t("storage.documentUploader.maxFilesHint", undefined, { count: effectiveMaxFiles })}`
                  : null}{" "}
                <button
                  type="button"
                  className="text-primary underline-offset-2 hover:underline disabled:pointer-events-none disabled:opacity-50"
                  disabled={!filePickerEnabled || isBusy || slotsLeft < 1}
                  onClick={(event) => {
                    event.stopPropagation();
                    openFilePicker();
                  }}
                >
                  {t("storage.documentUploader.browse")}
                </button>
              </p>
            </div>

            {files.length > 0 ? (
              <ul className="space-y-2">
                {files.map((file, index) => (
                  <li
                    key={`${file.name}-${file.size}-${index}`}
                    className="flex items-center justify-between gap-2 rounded-md border border-border bg-muted/30 px-3 py-2 text-sm"
                  >
                    <span className="truncate text-foreground">{file.name}</span>
                    <button
                      type="button"
                      className="shrink-0 text-muted-foreground hover:text-foreground"
                      disabled={isBusy}
                      onClick={() => removeFileAt(index)}
                      aria-label={t("storage.documentUploader.removeFile")}
                    >
                      <X className="size-4" aria-hidden />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 gap-2 border-t px-4 py-4">
          <Button type="button" variant="outline" disabled={isBusy} onClick={() => handleClose(false)}>
            {t("storage.documentUploader.cancel")}
          </Button>
          <Button type="button" disabled={!canSubmit || isBusy} onClick={() => void handleSubmit()}>
            {isBusy ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden />
                {t("storage.documentUploader.sending")}
              </>
            ) : isReplace ? (
              t("storage.documentUploader.replace")
            ) : (
              t("storage.documentUploader.link")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}