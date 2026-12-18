"use client";

import { useMemo, useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { WorkingDaysPills } from "@/components/features/settings/schedules/WorkingDaysPills";
import {
  applyScheduleProfileFormApiErrors,
  type ScheduleProfileFormValues,
} from "@/components/features/settings/schedules/schedule-profile-form-api-errors";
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
  useScheduleProfileCreate,
  useScheduleProfileUpdate,
} from "@/hooks/useScheduleProfiles";
import { useWorkCalendarList } from "@/hooks/useWorkCalendars";
import { t } from "@/i18n/t";
import {
  dailyCapacityHours,
  formatCapacityHours,
  isHhMm,
  parseHhMm,
} from "@/lib/time/hhmm";
import {
  DEFAULT_SCHEDULE_PROFILE_VALUES,
  type ScheduleProfileDto,
} from "@/types/dto/organization/schedule-profile.dto";
import type { WeekdayCode } from "@/types/dto/organization/work-calendars.dto";
import { WEEKDAY_ORDER } from "@/types/dto/organization/work-calendars.dto";

type DrawerScheduleProfileFormProps = {
  open: boolean;
  profile?: ScheduleProfileDto | null;
  canReadCalendars: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: (profile: ScheduleProfileDto) => void;
};

function FieldHelp({ labelKey }: { labelKey: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          className="inline-flex text-muted-foreground hover:text-foreground"
          aria-label={t(labelKey)}
        >
          <CircleHelp size={14} aria-hidden />
        </button>
      </TooltipTrigger>
      <TooltipContent className="z-[100010] max-w-xs" side="top">
        {t(labelKey)}
      </TooltipContent>
    </Tooltip>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b border-border pb-1 text-sm font-semibold">
      {children}
    </h3>
  );
}

function timeRules(requiredMessage: string) {
  return {
    required: requiredMessage,
    validate: (value: string) =>
      isHhMm(value) || t("schedules.profile.form.timeInvalid"),
  };
}

export function DrawerScheduleProfileForm({
  open,
  profile,
  canReadCalendars,
  onOpenChange,
  onSaved,
}: DrawerScheduleProfileFormProps) {
  const router = useRouter();
  const createProfile = useScheduleProfileCreate();
  const updateProfile = useScheduleProfileUpdate(profile?.id ?? "");
  const calendarsQuery = useWorkCalendarList(open && canReadCalendars);
  const isEdit = Boolean(profile);
  const [discardOpen, setDiscardOpen] = useState(false);

  const calendarOptions: Option[] = useMemo(
    () =>
      (calendarsQuery.data?.data ?? []).map((calendar) => ({
        value: calendar.id,
        label: calendar.code,
        keywords: [calendar.name, calendar.timezone],
      })),
    [calendarsQuery.data?.data],
  );

  const weekdayOptions: Option[] = WEEKDAY_ORDER.map((day) => ({
    value: day,
    label: t(`schedules.day.${day}.full`),
  }));

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ScheduleProfileFormValues>({
    defaultValues: {
      name: profile?.name ?? "",
      calendarId: profile?.calendarId ?? "",
      workStart: profile?.workStart ?? DEFAULT_SCHEDULE_PROFILE_VALUES.workStart,
      lunchStart:
        profile?.lunchStart ?? DEFAULT_SCHEDULE_PROFILE_VALUES.lunchStart,
      lunchEnd: profile?.lunchEnd ?? DEFAULT_SCHEDULE_PROFILE_VALUES.lunchEnd,
      workEnd: profile?.workEnd ?? DEFAULT_SCHEDULE_PROFILE_VALUES.workEnd,
      presenceDeadline:
        profile?.presenceDeadline ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.presenceDeadline,
      n1CheckTime:
        profile?.n1CheckTime ?? DEFAULT_SCHEDULE_PROFILE_VALUES.n1CheckTime,
      pmoTimesheetCheckTime:
        profile?.pmoTimesheetCheckTime ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.pmoTimesheetCheckTime,
      remoteMaxDaysWeek:
        profile?.remoteMaxDaysWeek ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.remoteMaxDaysWeek,
      remoteBlockedWeekdaysJson: profile?.remoteBlockedWeekdaysJson?.length
        ? [...profile.remoteBlockedWeekdaysJson]
        : [...DEFAULT_SCHEDULE_PROFILE_VALUES.remoteBlockedWeekdaysJson],
      remoteBlockOnClientDemo:
        profile?.remoteBlockOnClientDemo ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.remoteBlockOnClientDemo,
      remotePingSlaMin:
        profile?.remotePingSlaMin ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.remotePingSlaMin,
      remotePlanDeadlineDay:
        profile?.remotePlanDeadlineDay ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.remotePlanDeadlineDay,
      leaveMinNoticeDays:
        profile?.leaveMinNoticeDays ??
        DEFAULT_SCHEDULE_PROFILE_VALUES.leaveMinNoticeDays,
    },
  });

  const watched = useWatch({ control });
  const capacity = dailyCapacityHours(
    watched.workStart ?? "",
    watched.lunchStart ?? "",
    watched.lunchEnd ?? "",
    watched.workEnd ?? "",
  );

  const pending = createProfile.isPending || updateProfile.isPending;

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
    const presence = parseHhMm(values.presenceDeadline);
    const n1 = parseHhMm(values.n1CheckTime);
    if (presence !== null && n1 !== null && n1 <= presence) {
      setError("presenceDeadline", {
        message: t("schedules.profile.form.presenceOrder"),
      });
      setError("n1CheckTime", {
        message: t("schedules.profile.form.presenceOrder"),
      });
      return;
    }

    const body = {
      name: values.name.trim(),
      calendarId: values.calendarId,
      workStart: values.workStart,
      lunchStart: values.lunchStart,
      lunchEnd: values.lunchEnd,
      workEnd: values.workEnd,
      presenceDeadline: values.presenceDeadline,
      n1CheckTime: values.n1CheckTime,
      pmoTimesheetCheckTime: values.pmoTimesheetCheckTime,
      remoteMaxDaysWeek: Number(values.remoteMaxDaysWeek),
      remoteBlockedWeekdaysJson:
        values.remoteBlockedWeekdaysJson as WeekdayCode[],
      remoteBlockOnClientDemo: values.remoteBlockOnClientDemo,
      remotePingSlaMin: Number(values.remotePingSlaMin),
      remotePlanDeadlineDay: values.remotePlanDeadlineDay as WeekdayCode,
      leaveMinNoticeDays: Number(values.leaveMinNoticeDays),
    };

    const toastId = toast.loading(
      isEdit
        ? t("schedules.profile.form.updating")
        : t("schedules.profile.form.creating"),
    );

    const res =
      isEdit && profile
        ? await updateProfile.mutateAsync(body)
        : await createProfile.mutateAsync(body);

    if (res.error) {
      applyScheduleProfileFormApiErrors(res, setError, { toastId, router });
      return;
    }

    toast.success(
      isEdit
        ? t("schedules.profile.form.updated")
        : t("schedules.profile.form.created"),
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
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
          <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("schedules.profile.form.editTitle")
                  : t("schedules.profile.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {t("schedules.profile.form.hoursHelp")}
              </DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-4 py-4">
              <section className="space-y-3">
                <SectionTitle>
                  {t("schedules.profile.form.section.general")}
                </SectionTitle>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-profile-name">
                      {t("schedules.profile.form.name")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.nameHelp" />
                  </div>
                  <Input
                    id="schedule-profile-name"
                    maxLength={120}
                    aria-invalid={Boolean(errors.name)}
                    {...register("name", {
                      required: t("schedules.profile.form.nameRequired"),
                      validate: (value) =>
                        value.trim().length > 0 ||
                        t("schedules.profile.form.nameRequired"),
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
                    <Label>{t("schedules.profile.form.calendar")}</Label>
                    <FieldHelp labelKey="schedules.profile.form.calendarHelp" />
                  </div>
                  <Controller
                    name="calendarId"
                    control={control}
                    rules={{
                      required: t("schedules.profile.form.calendarRequired"),
                    }}
                    render={({ field }) => (
                      <Combobox
                        value={field.value}
                        options={calendarOptions}
                        placeholder={t("schedules.profile.form.calendar")}
                        onChange={field.onChange}
                      />
                    )}
                  />
                  {errors.calendarId ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.calendarId.message}
                    </p>
                  ) : null}
                </div>
              </section>

              <section className="space-y-3">
                <SectionTitle>
                  {t("schedules.profile.form.section.hours")}
                </SectionTitle>
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      ["workStart", "schedules.profile.form.workStart"],
                      ["lunchStart", "schedules.profile.form.lunchStart"],
                      ["lunchEnd", "schedules.profile.form.lunchEnd"],
                      ["workEnd", "schedules.profile.form.workEnd"],
                    ] as const
                  ).map(([name, labelKey]) => (
                    <div key={name} className="space-y-1.5">
                      <Label htmlFor={`schedule-${name}`}>{t(labelKey)}</Label>
                      <Input
                        id={`schedule-${name}`}
                        type="time"
                        aria-invalid={Boolean(errors[name])}
                        {...register(name, timeRules(t("schedules.profile.form.timeRequired")))}
                      />
                      {errors[name] ? (
                        <p className="text-sm text-destructive" role="alert">
                          {errors[name]?.message}
                        </p>
                      ) : null}
                    </div>
                  ))}
                </div>
                <p className="rounded-md bg-muted/60 px-3 py-2 text-sm">
                  {t("schedules.profile.form.capacity")}
                  {": "}
                  <span className="font-semibold">
                    {capacity != null
                      ? formatCapacityHours(capacity)
                      : "—"}
                  </span>
                </p>
              </section>

              <section className="space-y-3">
                <SectionTitle>
                  {t("schedules.profile.form.section.presence")}
                </SectionTitle>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-presence">
                      {t("schedules.profile.form.presenceDeadline")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.presenceDeadlineHelp" />
                  </div>
                  <Input
                    id="schedule-presence"
                    type="time"
                    aria-invalid={Boolean(errors.presenceDeadline)}
                    {...register(
                      "presenceDeadline",
                      timeRules(t("schedules.profile.form.timeRequired")),
                    )}
                  />
                  {errors.presenceDeadline ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.presenceDeadline.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-n1">
                      {t("schedules.profile.form.n1CheckTime")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.n1CheckTimeHelp" />
                  </div>
                  <Input
                    id="schedule-n1"
                    type="time"
                    aria-invalid={Boolean(errors.n1CheckTime)}
                    {...register(
                      "n1CheckTime",
                      timeRules(t("schedules.profile.form.timeRequired")),
                    )}
                  />
                  {errors.n1CheckTime ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.n1CheckTime.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-pmo">
                      {t("schedules.profile.form.pmoCheckTime")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.pmoCheckTimeHelp" />
                  </div>
                  <Input
                    id="schedule-pmo"
                    type="time"
                    aria-invalid={Boolean(errors.pmoTimesheetCheckTime)}
                    {...register(
                      "pmoTimesheetCheckTime",
                      timeRules(t("schedules.profile.form.timeRequired")),
                    )}
                  />
                  {errors.pmoTimesheetCheckTime ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.pmoTimesheetCheckTime.message}
                    </p>
                  ) : null}
                </div>
              </section>

              <section className="space-y-3">
                <SectionTitle>
                  {t("schedules.profile.form.section.remote")}
                </SectionTitle>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-remote-max">
                      {t("schedules.profile.form.remoteMax")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.remoteMaxHelp" />
                  </div>
                  <Input
                    id="schedule-remote-max"
                    type="number"
                    min={0}
                    max={5}
                    aria-invalid={Boolean(errors.remoteMaxDaysWeek)}
                    {...register("remoteMaxDaysWeek", {
                      valueAsNumber: true,
                      required: t("schedules.profile.form.remoteMaxHelp"),
                      min: { value: 0, message: t("errors.VAL_1301") },
                      max: { value: 5, message: t("errors.VAL_1301") },
                    })}
                  />
                  {errors.remoteMaxDaysWeek ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.remoteMaxDaysWeek.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label>{t("schedules.profile.form.remoteBlocked")}</Label>
                    <FieldHelp labelKey="schedules.profile.form.remoteBlockedHelp" />
                  </div>
                  <Controller
                    name="remoteBlockedWeekdaysJson"
                    control={control}
                    render={({ field }) => (
                      <WorkingDaysPills
                        interactive
                        value={field.value as WeekdayCode[]}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
                <label className="flex items-start gap-2 rounded-md border border-border px-3 py-2 text-sm">
                  <Controller
                    name="remoteBlockOnClientDemo"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="checkbox"
                        className="mt-1"
                        checked={field.value}
                        onChange={(event) =>
                          field.onChange(event.target.checked)
                        }
                      />
                    )}
                  />
                  <span>
                    <span className="inline-flex items-center gap-1.5 font-medium">
                      {t("schedules.profile.form.remoteBlockDemo")}
                      <FieldHelp labelKey="schedules.profile.form.remoteBlockDemoHelp" />
                    </span>
                  </span>
                </label>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-ping">
                      {t("schedules.profile.form.remotePingSla")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.remotePingSlaHelp" />
                  </div>
                  <Input
                    id="schedule-ping"
                    type="number"
                    min={1}
                    aria-invalid={Boolean(errors.remotePingSlaMin)}
                    {...register("remotePingSlaMin", {
                      valueAsNumber: true,
                      required: t("schedules.profile.form.positiveRequired"),
                      min: {
                        value: 1,
                        message: t("schedules.profile.form.positiveRequired"),
                      },
                    })}
                  />
                  {errors.remotePingSlaMin ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.remotePingSlaMin.message}
                    </p>
                  ) : null}
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label>{t("schedules.profile.form.remotePlanDay")}</Label>
                    <FieldHelp labelKey="schedules.profile.form.remotePlanDayHelp" />
                  </div>
                  <Controller
                    name="remotePlanDeadlineDay"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <Combobox
                        value={field.value}
                        options={weekdayOptions}
                        placeholder={t("schedules.profile.form.remotePlanDay")}
                        onChange={field.onChange}
                      />
                    )}
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="schedule-leave-notice">
                      {t("schedules.profile.form.leaveNotice")}
                    </Label>
                    <FieldHelp labelKey="schedules.profile.form.leaveNoticeHelp" />
                  </div>
                  <Input
                    id="schedule-leave-notice"
                    type="number"
                    min={1}
                    aria-invalid={Boolean(errors.leaveMinNoticeDays)}
                    {...register("leaveMinNoticeDays", {
                      valueAsNumber: true,
                      required: t("schedules.profile.form.positiveRequired"),
                      min: {
                        value: 1,
                        message: t("schedules.profile.form.positiveRequired"),
                      },
                    })}
                  />
                  {errors.leaveMinNoticeDays ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.leaveMinNoticeDays.message}
                    </p>
                  ) : null}
                </div>
              </section>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={pending}>
                {isEdit
                  ? t("schedules.profile.form.save")
                  : t("schedules.profile.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("schedules.profile.form.discardTitle")}
        description={t("schedules.profile.form.discardDescription")}
        confirmLabel={t("schedules.profile.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
