"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { CircleHelp } from "lucide-react";
import { toast } from "sonner";

import { applyLeaveFormApiErrors } from "@/components/features/time/requests/leave-form-api-errors";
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
import {
  useLeaveRequestCreate,
  useLeaveRequestUpdate,
} from "@/hooks/useLeaveRequests";
import { t } from "@/i18n/t";
import type { LeaveRequestDto } from "@/types/dto/leave/leave-requests.dto";

type FormValues = {
  startDate: string;
  endDate: string;
  userId: string | null;
  noticeOverride: boolean;
  noticeOverrideReason: string;
};

export function DrawerLeaveRequestForm({
  open,
  onOpenChange,
  noticeDays,
  canCreateForOthers,
  editing,
  currentUserId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  noticeDays: number;
  canCreateForOthers: boolean;
  editing: LeaveRequestDto | null;
  currentUserId: string;
}) {
  const create = useLeaveRequestCreate();
  const update = useLeaveRequestUpdate(editing?.id ?? "");
  const [discardOpen, setDiscardOpen] = useState(false);
  const isEdit = Boolean(editing);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      startDate: editing?.startDate ?? "",
      endDate: editing?.endDate ?? "",
      userId: canCreateForOthers ? currentUserId || null : null,
      noticeOverride: false,
      noticeOverrideReason: "",
    },
  });

  const [forOther, setForOther] = useState(false);
  const [showOverrideReason, setShowOverrideReason] = useState(false);
  const pending = create.isPending || update.isPending;

  function close() {
    onOpenChange(false);
    setForOther(false);
    setShowOverrideReason(false);
    reset();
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
    /** Ne jamais envoyer `userId` pour soi : l’API le traite comme un dépôt pour autrui. */
    const creatingForOther =
      canCreateForOthers &&
      Boolean(targetUserId) &&
      Boolean(currentUserId) &&
      targetUserId !== currentUserId;

    if (
      creatingForOther &&
      values.noticeOverride &&
      !values.noticeOverrideReason.trim()
    ) {
      setError("noticeOverrideReason", {
        message: t("leave.form.waiverReasonRequired"),
      });
      return;
    }

    const toastId = toast.loading(
      isEdit ? t("leave.form.updating") : t("leave.form.creating"),
    );

    if (isEdit && editing) {
      const res = await update.mutateAsync({
        startDate: values.startDate,
        endDate: values.endDate,
      });
      if (res.error) {
        applyLeaveFormApiErrors(res, setError, toastId);
        return;
      }
      toast.success(t("leave.form.updated"), { id: toastId });
      close();
      return;
    }

    const res = await create.mutateAsync({
      startDate: values.startDate,
      endDate: values.endDate,
      ...(creatingForOther && targetUserId
        ? {
            userId: targetUserId,
            ...(values.noticeOverride
              ? { noticeOverrideReason: values.noticeOverrideReason.trim() }
              : {}),
          }
        : {}),
    });

    if (res.error) {
      applyLeaveFormApiErrors(res, setError, toastId);
      return;
    }
    toast.success(t("leave.form.created"), { id: toastId });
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
              <DrawerTitle>
                {isEdit ? t("leave.form.editTitle") : t("leave.form.createTitle")}
              </DrawerTitle>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {!isEdit && canCreateForOthers ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label>{t("leave.form.person")}</Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("leave.form.personHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {t("leave.form.personHelp")}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Controller
                    name="userId"
                    control={control}
                    render={({ field }) => (
                      <PersonUserPicker
                        value={field.value}
                        onChange={(userId) => {
                          const forSomeoneElse =
                            Boolean(userId) &&
                            Boolean(currentUserId) &&
                            userId !== currentUserId;
                          field.onChange(userId);
                          setForOther(forSomeoneElse);
                          if (!forSomeoneElse) {
                            setShowOverrideReason(false);
                          }
                        }}
                      />
                    )}
                  />
                </div>
              ) : null}

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="leave-start">{t("leave.form.start")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("leave.form.noticeHelp", undefined, {
                          days: noticeDays,
                        })}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("leave.form.noticeHelp", undefined, {
                        days: noticeDays,
                      })}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="leave-start"
                  type="date"
                  aria-invalid={Boolean(errors.startDate)}
                  {...register("startDate", {
                    required: t("leave.form.startRequired"),
                  })}
                />
                {errors.startDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.startDate.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="leave-end">{t("leave.form.end")}</Label>
                <Input
                  id="leave-end"
                  type="date"
                  aria-invalid={Boolean(errors.endDate)}
                  {...register("endDate", {
                    required: t("leave.form.endRequired"),
                  })}
                />
                {errors.endDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.endDate.message}
                  </p>
                ) : null}
              </div>

              {forOther ? (
                <>
                  <Controller
                    name="noticeOverride"
                    control={control}
                    render={({ field }) => (
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          className="size-4 rounded border-border"
                          checked={field.value}
                          onChange={(event) => {
                            field.onChange(event.target.checked);
                            setShowOverrideReason(event.target.checked);
                          }}
                        />
                        {t("leave.form.waiver")}
                      </label>
                    )}
                  />
                  {showOverrideReason ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="leave-override-reason">
                        {t("leave.form.waiverReason")}
                      </Label>
                      <Input
                        id="leave-override-reason"
                        aria-invalid={Boolean(errors.noticeOverrideReason)}
                        {...register("noticeOverrideReason", {
                          validate: (value) =>
                            !getValues("noticeOverride") ||
                            value.trim().length > 0 ||
                            t("leave.form.waiverReasonRequired"),
                        })}
                      />
                      {errors.noticeOverrideReason ? (
                        <p className="text-sm text-destructive" role="alert">
                          {errors.noticeOverrideReason.message}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </>
              ) : null}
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
                {isEdit ? t("leave.form.save") : t("leave.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("leave.form.discardTitle")}
        description={t("leave.form.discardDescription")}
        confirmLabel={t("leave.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
