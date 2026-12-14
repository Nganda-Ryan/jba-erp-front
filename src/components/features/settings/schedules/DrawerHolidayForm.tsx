"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { applyHolidayFormApiErrors } from "@/components/features/settings/schedules/holiday-form-api-errors";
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
  calendarCode: string;
  calendarName: string;
  holiday?: CalendarHolidayDto | null;
  defaultDate?: string | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

function TypeOption({
  checked,
  onSelect,
  title,
  helpKey,
  disabled,
}: {
  checked: boolean;
  onSelect: () => void;
  title: string;
  helpKey: "schedules.holiday.form.kindHolidayHelp" | "schedules.holiday.form.kindCatchupHelp";
  disabled: boolean;
}) {
  const help = t(helpKey);
  return (
    <label className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-2 text-sm">
      <input
        type="radio"
        className="size-4 shrink-0"
        checked={checked}
        disabled={disabled}
        onChange={onSelect}
      />
      <span className="min-w-0 flex-1 font-medium">{title}</span>
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex shrink-0 text-muted-foreground hover:text-foreground"
            aria-label={help}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
          >
            <CircleHelp size={14} aria-hidden />
          </button>
        </TooltipTrigger>
        <TooltipContent className="z-[100010]" side="top">
          {help}
        </TooltipContent>
      </Tooltip>
    </label>
  );
}

export function DrawerHolidayForm({
  open,
  calendarId,
  calendarCode,
  calendarName,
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
          <form
            key={open ? (holiday?.id ?? defaultDate ?? "create") : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("schedules.holiday.form.editTitle")
                  : t("schedules.holiday.form.createTitle")}
              </DrawerTitle>
              <p className="text-left text-sm text-muted-foreground">
                <span className="sr-only">
                  {t("schedules.holiday.form.calendarContext")}{" "}
                </span>
                <span className="font-medium text-foreground">{calendarCode}</span>
                {calendarName ? (
                  <>
                    <span aria-hidden> · </span>
                    {calendarName}
                  </>
                ) : null}
              </p>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="holiday-label">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("schedules.holiday.form.label")}
                </Label>
                <Input
                  id="holiday-label"
                  maxLength={120}
                  aria-required
                  aria-invalid={Boolean(errors.label)}
                  disabled={pending}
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

              <div className="space-y-1.5">
                <Label htmlFor="holiday-date">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("schedules.holiday.form.date")}
                </Label>
                <Controller
                  name="holidayDate"
                  control={control}
                  rules={{
                    required: t("schedules.holiday.form.dateRequired"),
                    validate: (value) =>
                      isBusinessDate(value) ||
                      t("schedules.holiday.form.dateRequired"),
                  }}
                  render={({ field }) => (
                    <DatePicker
                      id="holiday-date"
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                      clearable={false}
                      locale="fr"
                    />
                  )}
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
                      <TypeOption
                        checked={field.value === "holiday"}
                        onSelect={() => field.onChange("holiday")}
                        title={t("schedules.detail.type.holiday")}
                        helpKey="schedules.holiday.form.kindHolidayHelp"
                        disabled={pending}
                      />
                      <TypeOption
                        checked={field.value === "catchup"}
                        onSelect={() => field.onChange("catchup")}
                        title={t("schedules.detail.type.catchup")}
                        helpKey="schedules.holiday.form.kindCatchupHelp"
                        disabled={pending}
                      />
                    </div>
                  )}
                />
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("schedules.holiday.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? isEdit
                    ? t("schedules.holiday.form.updating")
                    : t("schedules.holiday.form.creating")
                  : isEdit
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