"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { applyHolidayFormApiErrors } from "@/components/features/settings/schedules/holiday-form-api-errors";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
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
  useCalendarHolidayCreate,
  useCalendarHolidayUpdate,
} from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import { isBusinessDate } from "@/lib/time/business-date";
import type { CalendarHolidayDto } from "@/types/dto/organization/work-calendars.dto";

type FormValues = {
  holidayDate: string;
  label: string;
  kind: "holiday" | "catchup";
};

type DrawerHolidayFormProps = {
  open: boolean;
  calendarId: string;
  holiday?: CalendarHolidayDto | null;
  defaultDate?: string | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

export function DrawerHolidayForm({
  open,
  calendarId,
  holiday,
  defaultDate,
  onOpenChange,
  onSaved,
}: DrawerHolidayFormProps) {
  const router = useRouter();
  const createHoliday = useCalendarHolidayCreate(calendarId);
  const updateHoliday = useCalendarHolidayUpdate();
  const isEdit = Boolean(holiday);
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      holidayDate: holiday?.holidayDate ?? defaultDate ?? "",
      label: holiday?.label ?? "",
      kind: holiday
        ? holiday.isWorkingOverride
          ? "catchup"
          : "holiday"
        : "holiday",
    },
  });

  const pending = createHoliday.isPending || updateHoliday.isPending;

  function close() {
    onOpenChange(false);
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
    const body = {
      holidayDate: values.holidayDate,
      label: values.label.trim(),
      isWorkingOverride: values.kind === "catchup",
    };

    const toastId = toast.loading(
      isEdit
        ? t("schedules.holiday.form.updating")
        : t("schedules.holiday.form.creating"),
    );

    const res =
      isEdit && holiday
        ? await updateHoliday.mutateAsync({ id: holiday.id, body })
        : await createHoliday.mutateAsync(body);

    if (res.error) {
      applyHolidayFormApiErrors(res, setError, { toastId, router });
      return;
    }

    toast.success(
      isEdit
        ? t("schedules.holiday.form.updated")
        : t("schedules.holiday.form.created"),
      { id: toastId },
    );
    onSaved();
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
                {isEdit
                  ? t("schedules.holiday.form.editTitle")
                  : t("schedules.holiday.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {t("schedules.holiday.form.typeHelp")}
              </DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="holiday-date">
                  {t("schedules.holiday.form.date")}
                </Label>
                <Input
                  id="holiday-date"
                  type="date"
                  aria-invalid={Boolean(errors.holidayDate)}
                  {...register("holidayDate", {
                    required: t("schedules.holiday.form.dateRequired"),
                    validate: (value) =>
                      isBusinessDate(value) ||
                      t("schedules.holiday.form.dateRequired"),
                  })}
                />
                {errors.holidayDate ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.holidayDate.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>{t("schedules.holiday.form.type")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("schedules.holiday.form.typeHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]" side="top">
                      {t("schedules.holiday.form.typeHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="kind"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-col gap-2">
                      <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border px-3 py-2 text-sm">
                        <input
                          type="radio"
                          className="mt-1"
                          checked={field.value === "holiday"}
                          onChange={() => field.onChange("holiday")}
                        />
                        <span>
                          <span className="font-medium">
                            {t("schedules.detail.type.holiday")}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            Jour non travaillé.
                          </span>
                        </span>
                      </label>
                      <label className="flex cursor-pointer items-start gap-2 rounded-md border border-border px-3 py-2 text-sm">
                        <input
                          type="radio"
                          className="mt-1"
                          checked={field.value === "catchup"}
                          onChange={() => field.onChange("catchup")}
                        />
                        <span>
                          <span className="font-medium">
                            {t("schedules.detail.type.catchup")}
                          </span>
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            Jour normalement chômé qui devient travaillé.
                          </span>
                        </span>
                      </label>
                    </div>
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="holiday-label">
                  {t("schedules.holiday.form.label")}
                </Label>
                <Input
                  id="holiday-label"
                  maxLength={120}
                  aria-invalid={Boolean(errors.label)}
                  {...register("label", {
                    required: t("schedules.holiday.form.labelRequired"),
                    validate: (value) =>
                      value.trim().length > 0 ||
                      t("schedules.holiday.form.labelRequired"),
                  })}
                />
                {errors.label ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.label.message}
                  </p>
                ) : null}
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={pending}>
                {isEdit
                  ? t("schedules.holiday.form.save")
                  : t("schedules.holiday.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("schedules.calendar.form.discardTitle")}
        description={t("schedules.calendar.form.discardDescription")}
        confirmLabel={t("schedules.calendar.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
