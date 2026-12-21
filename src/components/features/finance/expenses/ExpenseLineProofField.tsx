"use client";

import { useRef } from "react";
import { FileText, Paperclip, Trash2, Upload } from "lucide-react";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import { DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES } from "@/lib/storage/document-upload-accept";

const ACCEPT = ".png,.jpg,.jpeg,.webp,.pdf,.txt,.csv";
const MAX_FILES = 5;

export function ExpenseLineProofField({
  files,
  disabled,
  required = false,
  error,
  onFilesChange,
}: {
  files: File[];
  disabled?: boolean;
  required?: boolean;
  error?: string;
  onFilesChange: (files: File[]) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const slotsLeft = Math.max(0, MAX_FILES - files.length);

  function addFiles(list: FileList | null) {
    if (!list || list.length === 0) return;
    const next = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= MAX_FILES) break;
      if (file.size > DEFAULT_MAX_DOCUMENT_UPLOAD_BYTES) continue;
      next.push(file);
    }
    onFilesChange(next);
    if (inputRef.current) inputRef.current.value = "";
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-sm font-medium text-foreground">
          <Paperclip className="size-4 text-muted-foreground" aria-hidden />
          {required ? (
            <span className="text-destructive" aria-hidden>
              *
            </span>
          ) : null}{" "}
          {t("expenses.form.proof")}
        </h3>
        {slotsLeft > 0 ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            <Upload className="size-4" aria-hidden />
            {t("expenses.form.proofAdd")}
          </Button>
        ) : null}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        multiple
        className="sr-only"
        disabled={disabled}
        onChange={(event) => addFiles(event.target.files)}
      />
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {files.length === 0 ? (
        <EmptyStatePanel message={t("expenses.detail.attachmentsEmpty")} />
      ) : (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${index}`}
              className="flex min-w-0 items-center gap-2 rounded-lg border border-border/70 bg-muted/40 px-3 py-2 text-sm"
            >
              <FileText
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden
              />
              <p className="min-w-0 flex-1 truncate font-medium">{file.name}</p>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8"
                disabled={disabled}
                aria-label={t("expenses.form.proofRemove", undefined, {
                  name: file.name,
                })}
                onClick={() =>
                  onFilesChange(files.filter((_, itemIndex) => itemIndex !== index))
                }
              >
                <Trash2 className="size-4 text-destructive" aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
