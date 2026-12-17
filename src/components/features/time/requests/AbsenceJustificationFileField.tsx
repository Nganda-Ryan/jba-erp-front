"use client";

import { CircleHelp } from "lucide-react";

import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { t } from "@/i18n/t";
import { ABSENCE_JUSTIFICATION_MIME_TYPES } from "@/lib/absence/justification-file";

const ACCEPT = [...ABSENCE_JUSTIFICATION_MIME_TYPES].join(",");

export function AbsenceJustificationFileField({
  id = "absence-justification",
  disabled,
  onChange,
}: {
  id?: string;
  disabled?: boolean;
  onChange: (file: File | undefined) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Label htmlFor={id}>{t("absence.form.justification")}</Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={t("absence.detail.fileHelp")}
            >
              <CircleHelp size={14} aria-hidden />
            </button>
          </TooltipTrigger>
          <TooltipContent className="z-[100010]">
            {t("absence.detail.fileHelp")}
          </TooltipContent>
        </Tooltip>
      </div>
      <input
        id={id}
        type="file"
        accept={ACCEPT}
        disabled={disabled}
        className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium"
        onChange={(event) => {
          const file = event.target.files?.[0];
          onChange(file);
        }}
      />
      <p className="text-xs text-muted-foreground">
        {t("absence.form.justificationHint")}
      </p>
    </div>
  );
}