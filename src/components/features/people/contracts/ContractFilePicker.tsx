"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import {
  DEFAULT_DOCUMENT_UPLOAD_ACCEPT,
  DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
} from "@/lib/storage/document-upload-accept";
import { formatUploadByteSize } from "@/lib/storage/format-upload-byte-size";
import { cn } from "@/lib/utils";

export function ContractFilePicker({
  file,
  onFileChange,
  disabled,
}: {
  file: File | null;
  onFileChange: (file: File | null) => void;
  disabled?: boolean;
}) {
  const onDrop = useCallback(
    (accepted: File[]) => {
      onFileChange(accepted[0] ?? null);
    },
    [onFileChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled,
    multiple: false,
    accept: DEFAULT_DOCUMENT_UPLOAD_ACCEPT,
    maxSize: DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
  });

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{t("people.contracts.document")}</p>
      {file ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm">
          <span className="min-w-0 truncate">
            {file.name} ({formatUploadByteSize(file.size)})
          </span>
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="size-7"
            aria-label={t("people.contracts.removeFile")}
            disabled={disabled}
            onClick={() => onFileChange(null)}
          >
            <X className="size-3.5" aria-hidden />
          </Button>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-3 py-6 text-center text-sm text-muted-foreground",
            isDragActive && "border-primary bg-muted/40",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <input {...getInputProps()} />
          <Upload className="size-5" aria-hidden />
          <span>{t("people.contracts.dropFile")}</span>
        </div>
      )}
    </div>
  );
}
