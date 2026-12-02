"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { CircleHelp } from "lucide-react";
import { toast } from "sonner";

import { applyAbsenceFormApiErrors } from "@/components/features/time/requests/absence-form-api-errors";
import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAbsenceCreate } from "@/hooks/useAbsences";
import { t } from "@/i18n/t";
import { isRegieCollaborator } from "@/lib/absence/absence-actions";
import { useSessionRoles } from "@/store/sessionUserStore";

type FormValues = {
  startDate: string;
  endDate: string;
  userId: string | null;
};

export function DrawerAbsenceForm({
  open,
  onOpenChange,
  canCreateForOthers,
  currentUserId,
  presenceDeadline,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  canCreateForOthers: boolean;
  currentUserId: string;
  presenceDeadline: string;
}) {
  const roles = useSessionRoles();
  const create = useAbsenceCreate();
  const [discardOpen, setDiscardOpen] = useState(false);
  const pending = create.isPending;
  const showRegieHelp = isRegieCollaborator(roles);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      startDate: "",
      endDate: "",
      userId: canCreateForOthers ? currentUserId || null : null,
    },
  });

  function close() {
    onOpenChange(false);
    reset({
      startDate: "",
      endDate: "",
      userId: canCreateForOthers ? currentUserId || null : null,
    });
  }

  function requestClose() {
    if (pending) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    close();
  }

  const onSubmit = handleSubmit(async (values) => {
    const targetUserId = values.userId?.trim() || null;
    const creatingForOther =
      canCreateForOthers &&
      Boolean(targetUserId) &&
      Boolean(currentUserId) &&
      targetUserId !== currentUserId;

    const toastId = toast.loading(t("absence.form.creating"));
    const res = await create.mutateAsync({
      startDate: values.startDate,
      ...(values.endDate ? { endDate: values.endDate } : {}),
      ...(creatingForOther && targetUserId ? { userId: targetUserId } : {}),
    });

    if (res.error) {
      applyAbsenceFormApiErrors(res, setError, toastId);
      return;
    }

    const notified = res.data?.notifiedOnTime;
    toast.success(
      notified === true
        ? t("absence.form.createdNotified")
        : notified === false
          ? t("absence.form.createdUnnotified")
          : t("absence.form.created"),
      { id: toastId },
    );
    close();
  });

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) requestClose();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("absence.form.createTitle")}</DrawerTitle>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <p className="text-sm text-muted-foreground">
                {t("absence.form.deadlineHelp", undefined, {
                  deadline: presenceDeadline || "09:45",
                })}
              </p>
              {showRegieHelp ? (
                <p className="text-sm text-muted-foreground">
                  {t("absence.form.regieHelp")}
                </p>
              ) : null}

              {canCreateForOthers ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label>{t("absence.form.person")}</Label>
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
                    name="userId"
                    control={control}
                    render={({ field }) => (
                      <PersonUserPicker
                        value={field.value}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="absence-start">{t("absence.form.start")}</Label>
                <Input
                  id="absence-start"
                  type="date"
                  aria-invalid={Boolean(errors.startDate)}
                  {...register("startDate", {
                    required: t("absence.form.startRequired"),
                  })}
                />
                {errors.startDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.startDate.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="absence-end">{t("absence.form.end")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("absence.form.endHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("absence.form.endHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input id="absence-end" type="date" {...register("endDate")} />
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={requestClose}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={pending}>
                {t("absence.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("absence.form.discardTitle")}
        description={t("absence.form.discardDescription")}
        confirmLabel={t("absence.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
