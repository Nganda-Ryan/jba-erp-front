"use client";

import { useState } from "react";
import {
  Controller,
  useForm,
  useWatch,
  type Control,
} from "react-hook-form";
import { CircleHelp } from "lucide-react";
import { toast } from "sonner";

import {
  AbsenceDeclareSubjectField,
  type AbsenceSubjectFormValues,
} from "@/components/features/time/requests/AbsenceDeclareSubjectField";
import { applyAbsenceFormApiErrors } from "@/components/features/time/requests/absence-form-api-errors";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAbsenceCreate } from "@/hooks/useAbsences";
import { t } from "@/i18n/t";
import { isRegieCollaborator } from "@/lib/absence/absence-actions";
import {
  isBusinessDateOnOrAfter,
  isValidInclusiveBusinessDateRange,
  todayBusinessDateInTimeZone,
} from "@/lib/time";
import { parseIsoDate } from "@/lib/utils";
import { useSessionRoles, useSessionUser } from "@/store/sessionUserStore";

type FormValues = {
  subjectUserId: string;
  startDate: string;
  endDate: string;
};

export function DrawerAbsenceForm({
  open,
  onOpenChange,
  presenceDeadline,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  presenceDeadline: string;
}) {
  const session = useSessionUser();
  const roles = useSessionRoles();
  const create = useAbsenceCreate();
  const [discardOpen, setDiscardOpen] = useState(false);
  const pending = create.isPending;
  const showRegieHelp = isRegieCollaborator(roles);
  const todayYmd = todayBusinessDateInTimeZone(session?.timezone ?? "UTC");
  const startMinDate = parseIsoDate(todayYmd);

  const {
    control,
    handleSubmit,
    reset,
    setError,
    getValues,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      subjectUserId: session?.userId ?? "",
      startDate: "",
      endDate: "",
    },
  });

  const startDate = useWatch({ control, name: "startDate" });

  function close() {
    onOpenChange(false);
    reset({
      subjectUserId: session?.userId ?? "",
      startDate: "",
      endDate: "",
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
    if (!isBusinessDateOnOrAfter(values.startDate, todayYmd)) {
      setError("startDate", { message: t("leave.form.startNotPast") });
      return;
    }
    if (
      !isValidInclusiveBusinessDateRange(values.startDate, values.endDate)
    ) {
      setError("endDate", { message: t("leave.form.endNotBeforeStart") });
      return;
    }

    const toastId = toast.loading(t("absence.form.creating"));
    const userId =
      values.subjectUserId && values.subjectUserId !== session?.userId
        ? values.subjectUserId
        : undefined;
    const res = await create.mutateAsync({
      startDate: values.startDate,
      ...(values.endDate ? { endDate: values.endDate } : {}),
      ...(userId ? { userId } : {}),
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
          <form
            key={open ? session?.userId ?? "open" : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("absence.form.createTitle")}</DrawerTitle>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <AbsenceDeclareSubjectField
                control={control as unknown as Control<AbsenceSubjectFormValues>}
                subjectUserIdError={errors.subjectUserId?.message}
              />
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="absence-start">
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("absence.form.start")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("absence.form.deadlineHelp", undefined, {
                          deadline: presenceDeadline || "09:45",
                        })}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("absence.form.deadlineHelp", undefined, {
                        deadline: presenceDeadline || "09:45",
                      })}
                    </TooltipContent>
                  </Tooltip>
                  {showRegieHelp ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          aria-label={t("absence.form.regieHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {t("absence.form.regieHelp")}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
                <Controller
                  name="startDate"
                  control={control}
                  rules={{
                    required: t("absence.form.startRequired"),
                    validate: (value) =>
                      isBusinessDateOnOrAfter(value, todayYmd) ||
                      t("leave.form.startNotPast"),
                  }}
                  render={({ field }) => (
                    <DatePicker
                      id="absence-start"
                      value={field.value}
                      minDate={startMinDate}
                      clearable={false}
                      onChange={(value) => {
                        field.onChange(value);
                        const end = getValues("endDate");
                        if (
                          value &&
                          end &&
                          !isValidInclusiveBusinessDateRange(value, end)
                        ) {
                          setValue("endDate", "", { shouldValidate: true });
                        }
                      }}
                    />
                  )}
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
                <Controller
                  name="endDate"
                  control={control}
                  rules={{
                    validate: (value, values) => {
                      if (!value || !values.startDate) return true;
                      return (
                        isValidInclusiveBusinessDateRange(
                          values.startDate,
                          value,
                        ) || t("leave.form.endNotBeforeStart")
                      );
                    },
                  }}
                  render={({ field }) => (
                    <DatePicker
                      id="absence-end"
                      value={field.value}
                      minDate={parseIsoDate(startDate) ?? startMinDate}
                      onChange={field.onChange}
                      clearable
                    />
                  )}
                />
                {errors.endDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.endDate.message}
                  </p>
                ) : null}
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                onClick={requestClose}
              >
                {t("leave.requests.cancel")}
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
