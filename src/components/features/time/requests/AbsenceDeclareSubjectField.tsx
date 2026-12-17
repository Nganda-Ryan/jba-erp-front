"use client";

import { useMemo } from "react";
import { Controller, type Control } from "react-hook-form";
import { CircleHelp } from "lucide-react";

import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { Combobox, type Option } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useEffectivePermissions } from "@/hooks/useMyPermissions";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import {
  canDeclareAbsenceForAnyUser,
  canDeclareAbsenceForOthers,
} from "@/lib/absence/absence-actions";
import { useSessionLedUserIds, useSessionUser } from "@/store/sessionUserStore";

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
  const ledUserIds = useSessionLedUserIds();
  const permissions = useEffectivePermissions();
  const currentUserId = session?.userId ?? "";

  const showPicker = canDeclareAbsenceForOthers(ledUserIds, permissions);
  const catalogPicker = canDeclareAbsenceForAnyUser(permissions);

  const list = useUserList(
    {
      page: 1,
      limit: 100,
      order: "ASC",
      orderBy: "fullName",
      isActive: true,
    },
    showPicker && !catalogPicker,
  );

  const ledOptions: Option[] = useMemo(() => {
    if (!showPicker || catalogPicker) return [];
    const people = list.data?.data?.items ?? [];
    const allowed = new Set([currentUserId, ...ledUserIds]);
    const options: Option[] = [];
    for (const person of people) {
      if (!allowed.has(person.userId)) continue;
      options.push({
        value: person.userId,
        label:
          person.userId === currentUserId
            ? `${person.fullName} (${t("absence.form.personSelf")})`
            : person.fullName,
        keywords: [person.email],
      });
    }
    if (options.length === 0 && currentUserId) {
      options.push({
        value: currentUserId,
        label: session?.fullName ?? currentUserId,
      });
    }
    return options;
  }, [
    catalogPicker,
    currentUserId,
    ledUserIds,
    list.data?.data?.items,
    session?.fullName,
    showPicker,
  ]);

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
            <button
              type="button"
              aria-label={t("absence.form.personHelp")}
            >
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
        render={({ field }) =>
          catalogPicker ? (
            <PersonUserPicker
              value={field.value || null}
              placeholder={t("absence.form.personPlaceholder")}
              onChange={(userId) => field.onChange(userId ?? "")}
            />
          ) : (
            <Combobox
              value={field.value}
              options={ledOptions}
              className="w-full"
              onChange={(value) => field.onChange(value || currentUserId)}
            />
          )
        }
      />
      {subjectUserIdError ? (
        <p className="text-sm text-destructive" role="alert">
          {subjectUserIdError}
        </p>
      ) : null}
    </div>
  );
}