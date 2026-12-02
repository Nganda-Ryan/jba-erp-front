"use client";

import { useRef, useState } from "react";
import { toast } from "sonner";

import { uploadOnboardingDocumentAction } from "@/actions/onboarding.actions";
import { Button } from "@/components/ui/button";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { OnboardingDocType } from "@/services/hr/onboarding.service";

type Props = {
  userId: string;
  docType: OnboardingDocType;
  label: string;
  signed: boolean;
  onUploaded: () => void;
};

export function OnboardingDocUploadRow({
  userId,
  docType,
  label,
  signed,
  onUploaded,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState(false);

  async function onFileChange(file: File | undefined) {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast.error("Seuls les fichiers PDF sont acceptés.");
      return;
    }
    const formData = new FormData();
    formData.append("file", file);
    setPending(true);
    const res = await uploadOnboardingDocumentAction(userId, docType, formData);
    setPending(false);
    if (inputRef.current) inputRef.current.value = "";
    if (res.error) {
      toast.error(getApiErrorMessage(res, "Téléversement impossible."));
      return;
    }
    toast.success(`${label} enregistré.`);
    onUploaded();
  }

  return (
    <li className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">{signed ? "Signé" : "En attente"}</span>
        {!signed ? (
          <>
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              className="sr-only"
              id={`onboarding-upload-${docType}`}
              onChange={(e) => void onFileChange(e.target.files?.[0])}
              disabled={pending}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pending}
              onClick={() => inputRef.current?.click()}
            >
              {pending ? "Envoi…" : "Téléverser PDF"}
            </Button>
          </>
        ) : null}
      </div>
    </li>
  );
}