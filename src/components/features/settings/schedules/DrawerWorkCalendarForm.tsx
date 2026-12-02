"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { applyCalendarFormApiErrors } from "@/components/features/settings/schedules/calendar-form-api-errors";
import { WorkingDaysPills } from "@/components/features/settings/schedules/WorkingDaysPills";
import { normalizeWorkCalendarCode } from "@/components/features/settings/schedules/work-calendar-code";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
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
  useWorkCalendarCreate,
  useWorkCalendarUpdate,
} from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import {
  DEFAULT_IANA_TIMEZONE,
  listIanaTimeZones,
} from "@/lib/timezone/iana-timezones";
import {
  DEFAULT_WORKING_DAYS,
  type WeekdayCode,
  type WorkCalendarDto,
} from "@/types/dto/organization/work-calendars.dto";

const TIMEZONE_OPTIONS: Option[] = listIanaTimeZones().map((zone) => ({
  value: zone,
  label: zone,
}));

type FormValues = {
  code: string;
  name: string;
  timezone: string;
  workingDays: WeekdayCode[];
};

type DrawerWorkCalendarFormProps = {
  open: boolean;
  calendar?: WorkCalendarDto | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (calendar: WorkCalendarDto) => void;
};

export function DrawerWorkCalendarForm({
  open,
  calendar,
  onOpenChange,
  onSaved,
}: DrawerWorkCalendarFormProps) {
  const router = useRouter();
  const createCalendar = useWorkCalendarCreate();
  const updateCalendar = useWorkCalendarUpdate(calendar?.id ?? "");
  const isEdit = Boolean(calendar);
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      code: calendar?.code ?? "",
      name: calendar?.name ?? "",
      timezone: calendar?.timezone ?? DEFAULT_IANA_TIMEZONE,
      workingDays: calendar?.workingDays?.length
        ? [...calendar.workingDays]
        : [...DEFAULT_WORKING_DAYS],
    },
  });

  const pending = createCalendar.isPending || updateCalendar.isPending;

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
    if (values.workingDays.length === 0) {
      setError("workingDays", {
        message: t("schedules.calendar.form.workingDaysRequired"),
      });
      return;
    }

    const body = {
      code: values.code.trim(),
      name: values.name.trim(),
      timezone: values.timezone,
      workingDays: values.workingDays,
    };

    const toastId = toast.loading(
      isEdit
        ? t("schedules.calendar.form.updating")
        : t("schedules.calendar.form.creating"),
    );

    const res =
      isEdit && calendar
        ? await updateCalendar.mutateAsync(body)
        : await createCalendar.mutateAsync(body);

    if (res.error) {
      applyCalendarFormApiErrors(res, setError, { toastId, router });
      return;
    }

    toast.success(
      isEdit
        ? t("schedules.calendar.form.updated")
        : t("schedules.calendar.form.created"),
      { id: toastId },
    );
    if (res.data) onSaved(res.data);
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
                  ? t("schedules.calendar.form.editTitle")
                  : t("schedules.calendar.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {t("schedules.calendar.form.codeHelp")}
              </DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="work-calendar-code">
                    {t("schedules.calendar.form.code")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("schedules.calendar.form.codeHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]" side="top">
                      {t("schedules.calendar.form.codeHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="work-calendar-code"
                  maxLength={50}
                  autoCapitalize="characters"
                  aria-invalid={Boolean(errors.code)}
                  {...register("code", {
                    required: t("schedules.calendar.form.codeRequired"),
                    validate: (value) =>
                      /^[A-Z0-9_]+$/.test(value) ||
                      t("schedules.calendar.form.codeInvalid"),
                    onChange: (event) => {
                      event.target.value = normalizeWorkCalendarCode(
                        event.target.value,
                      );
                    },
                  })}
                />
                {errors.code ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.code.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="work-calendar-name">
                    {t("schedules.calendar.form.name")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("schedules.calendar.form.nameHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]" side="top">
                      {t("schedules.calendar.form.nameHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="work-calendar-name"
                  maxLength={120}
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    required: t("schedules.calendar.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 ||
                      t("schedules.calendar.form.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>{t("schedules.calendar.form.timezone")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("schedules.calendar.form.timezoneHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]" side="top">
                      {t("schedules.calendar.form.timezoneHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="timezone"
                  control={control}
                  rules={{
                    required: t("schedules.calendar.form.timezoneRequired"),
                  }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      options={TIMEZONE_OPTIONS}
                      placeholder={t("schedules.calendar.form.timezone")}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.timezone ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.timezone.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label>{t("schedules.calendar.form.workingDays")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t(
                          "schedules.calendar.form.workingDaysHelp",
                        )}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]" side="top">
                      {t("schedules.calendar.form.workingDaysHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="workingDays"
                  control={control}
                  rules={{
                    validate: (value) =>
                      value.length > 0 ||
                      t("schedules.calendar.form.workingDaysRequired"),
                  }}
                  render={({ field }) => (
                    <WorkingDaysPills
                      interactive
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.workingDays ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.workingDays.message}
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
                  ? t("schedules.calendar.form.save")
                  : t("schedules.calendar.form.create")}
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
