"use client";

import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DEFAULT_DOCUMENT_UPLOAD_ACCEPT,
  DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
} from "@/lib/storage/document-upload-accept";
import { formatUploadByteSize } from "@/lib/storage/format-upload-byte-size";
import { cn } from "@/lib/utils";

type StagedProjectDocumentsFieldProps = {
  label: string;
  hint?: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
  disabled?: boolean;
  maxFiles?: number;
};

export function StagedProjectDocumentsField({
  label,
  hint,
  files,
  onFilesChange,
  disabled = false,
  maxFiles = 5,
}: StagedProjectDocumentsFieldProps) {
  const slotsLeft = Math.max(0, maxFiles - files.length);

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length === 0) return;
      onFilesChange([...files, ...accepted].slice(0, maxFiles));
    },
    [files, maxFiles, onFilesChange],
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    disabled: disabled || slotsLeft < 1,
    multiple: maxFiles > 1,
    maxFiles: slotsLeft,
    accept: DEFAULT_DOCUMENT_UPLOAD_ACCEPT,
    maxSize: DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES,
    noClick: true,
    noKeyboard: true,
  });

  function removeAt(index: number) {
    onFilesChange(files.filter((_, itemIndex) => itemIndex !== index));
  }

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-medium">{label}</p>
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {files.length > 0 ? (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="flex items-center justify-between gap-2 rounded-lg border border-border px-3 py-2 text-sm"
            >
              <span className="min-w-0 truncate">
                {file.name} ({formatUploadByteSize(file.size)})
              </span>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                className="size-7 shrink-0"
                disabled={disabled}
                aria-label={`Retirer ${file.name}`}
                onClick={() => removeAt(index)}
              >
                <X className="size-3.5" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {slotsLeft > 0 ? (
        <div
          {...getRootProps()}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed px-3 py-4 text-center text-sm text-muted-foreground",
            isDragActive && "border-primary bg-muted/40",
            disabled && "pointer-events-none opacity-50",
          )}
        >
          <input {...getInputProps()} />
          <Upload className="size-5" aria-hidden />
          <span>
            Déposer ou{" "}
            <button
              type="button"
              className="text-primary underline-offset-2 hover:underline"
              disabled={disabled}
              onClick={(event) => {
                event.stopPropagation();
                open();
              }}
            >
              parcourir
            </button>
          </span>
        </div>
      ) : null}
    </div>
  );
}