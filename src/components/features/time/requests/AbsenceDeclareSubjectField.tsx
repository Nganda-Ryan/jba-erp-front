"use client";

import { Controller, type Control } from "react-hook-form";
import { CircleHelp } from "lucide-react";

import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { canDeclareAbsenceForOthers } from "@/lib/absence/absence-actions";
import { useSessionUser } from "@/store/sessionUserStore";

export type AbsenceSubjectFormValues = {
  subjectUserId: string;
  startDate?: string;
  endDate?: string;
  requestType?: string;
};

export function AbsenceDeclareSubjectField({
  control,
  subjectUserIdError,
}: {
  control: Control<AbsenceSubjectFormValues>;
  subjectUserIdError?: string;
}) {
  const session = useSessionUser();
  const permissions = useEffectivePermissions();
  const currentUserId = session?.userId ?? "";
  const showPicker = canDeclareAbsenceForOthers(permissions);

  if (!showPicker || !currentUserId) return null;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <Label>
          <span className="text-destructive" aria-hidden>
            *
          </span>{" "}
          {t("absence.form.person")}
        </Label>
        <Tooltip>
          <TooltipTrigger asChild>
            <button type="button" aria-label={t("absence.form.personHelp")}>
              <CircleHelp size={14} aria-hidden />
            </button>
          </TooltipTrigger>
          <TooltipContent className="z-[100010]">
            {t("absence.form.personHelp")}
          </TooltipContent>
        </Tooltip>
      </div>
      <Controller
        name="subjectUserId"
        control={control}
        rules={{ required: t("absence.form.personRequired") }}
        render={({ field }) => (
          <PersonUserPicker
            value={field.value || null}
            placeholder={t("absence.form.personPlaceholder")}
            onChange={(userId) => field.onChange(userId ?? "")}
          />
        )}
      />
      {subjectUserIdError ? (
        <p className="text-sm text-destructive" role="alert">
          {subjectUserIdError}
        </p>
      ) : null}
    </div>
  );
}
