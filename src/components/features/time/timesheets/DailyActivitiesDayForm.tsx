"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { useDailyTimesheetSave, useMyDailyTimesheet } from "@/hooks/useDailyTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { DailyActivityDto } from "@/types/dto/timesheets/daily-timesheets.dto";

type ActivityFormLine = {
  id?: string;
  taskId: string;
  startTime: string;
  endTime: string;
  descriptionHtml: string;
  locked: boolean;
};

type DailyActivitiesFormValues = {
  activities: ActivityFormLine[];
};

const emptyLine = (): ActivityFormLine => ({
  taskId: "",
  startTime: "08:00",
  endTime: "12:00",
  descriptionHtml: "",
  locked: false,
});

function toFormLines(activities: DailyActivityDto[]): ActivityFormLine[] {
  if (activities.length === 0) return [emptyLine()];
  return activities.map((row) => ({
    id: row.id,
    taskId: row.taskId ?? "",
    startTime: row.startTime,
    endTime: row.endTime,
    descriptionHtml: row.descriptionHtml,
    locked: row.status === "VALIDATED",
  }));
}

function activitySummary(line: ActivityFormLine | undefined, taskOptions: Option[]): string {
  const taskLabel =
    taskOptions.find((option) => option.value === line?.taskId)?.label ??
    t("timesheets.taskUnset");
  const start = line?.startTime || t("timesheets.unset");
  const end = line?.endTime || t("timesheets.unset");
  return `${taskLabel} · ${start} - ${end}`;
}

/** Édition d'une journée d'activités, rendue dans la page de détail (plus de drawer). */
export function DailyActivitiesDayForm({
  workDate,
  onSaved,
  onCancel,
}: {
  workDate: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const dayQuery = useMyDailyTimesheet(workDate);
  const day = dayQuery.data?.error ? null : dayQuery.data?.data;
  const save = useDailyTimesheetSave();
  const [discardOpen, setDiscardOpen] = useState(false);
  const [collapsedIds, setCollapsedIds] = useState<string[]>([]);

  const defaultValues = useMemo(
    (): DailyActivitiesFormValues => ({
      activities: toFormLines(day?.activities ?? []),
    }),
    [day?.activities],
  );

  const form = useForm<DailyActivitiesFormValues>({
    defaultValues,
    values: dayQuery.isPending ? undefined : defaultValues,
  });
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "activities",
  });

  const taskOptions: Option[] = (day?.loggableTasks ?? []).map((task) => ({
    value: task.id,
    label: `${task.projectName} · ${task.title}`,
  }));

  function requestCancel() {
    if (form.formState.isDirty) {
      setDiscardOpen(true);
      return;
    }
    onCancel();
  }

  function toggleCollapsed(fieldId: string) {
    setCollapsedIds((current) =>
      current.includes(fieldId)
        ? current.filter((id) => id !== fieldId)
        : [...current, fieldId],
    );
  }

  async function onSubmit(values: DailyActivitiesFormValues) {
    const toastId = toast.loading(t("timesheets.form.saving"));
    const res = await save.mutateAsync({
      workDate,
      body: {
        activities: values.activities.map((line) => ({
          id: line.id,
          taskId: line.taskId,
          startTime: line.startTime,
          endTime: line.endTime,
          descriptionHtml: line.descriptionHtml,
        })),
      },
    });
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        setError: form.setError,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }
    toast.success(t("timesheets.daily.saved"), { id: toastId });
    onSaved();
  }

  const locked = Boolean(day?.locked);
  const pending = save.isPending;
  const watchedActivities = form.watch("activities");
  // Journée jamais déclarée : l’API peut répondre 404, la saisie reste possible.
  const dayMissing = dayQuery.data?.code === ErrorCode.RESOURCE_NOT_FOUND;

  return (
    <>
      <form className="flex flex-col gap-3" onSubmit={form.handleSubmit(onSubmit)}>
        {dayQuery.isPending ? (
          <div className="space-y-2" role="status" aria-label={t("layout.loading")}>
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : null}

        {dayQuery.data?.error && !dayMissing ? (
          <p className="text-sm text-destructive" role="alert">
            {t("timesheets.self.loadError")}
          </p>
        ) : null}

        {locked ? (
          <p className="text-sm text-muted-foreground" role="status">
            {t("timesheets.daily.locked")}
          </p>
        ) : null}

        {fields.map((field, index) => {
          const line = watchedActivities?.[index];
          const lineLocked = Boolean(line?.locked) || locked;
          const collapsed = collapsedIds.includes(field.id);
          return (
            <div key={field.id} className="space-y-2 rounded-xl border border-border p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {t("timesheets.daily.activityLine").replace("{n}", String(index + 1))}
                  </p>
                  {collapsed ? (
                    <p className="truncate text-xs text-muted-foreground">
                      {activitySummary(line, taskOptions)}
                    </p>
                  ) : null}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {!lineLocked && fields.length > 1 ? (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label={t("timesheets.daily.removeActivity")}
                      onClick={() => remove(index)}
                    >
                      <Trash2 size={16} className="text-destructive" aria-hidden />
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    aria-expanded={!collapsed}
                    aria-label={
                      collapsed ? t("timesheets.daily.expand") : t("timesheets.daily.collapse")
                    }
                    onClick={() => toggleCollapsed(field.id)}
                  >
                    {collapsed ? (
                      <ChevronDown size={16} className="text-muted-foreground" aria-hidden />
                    ) : (
                      <ChevronUp size={16} className="text-muted-foreground" aria-hidden />
                    )}
                  </Button>
                </div>
              </div>

              {lineLocked && !locked ? (
                <p className="text-xs text-muted-foreground">
                  {t("timesheets.daily.lineValidated")}
                </p>
              ) : null}

              <div className={collapsed ? "hidden" : "space-y-2"}>
                <div className="space-y-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>*</span>{" "}
                    {t("timesheets.form.task")}
                  </Label>
                  <Controller
                    name={`activities.${index}.taskId`}
                    control={form.control}
                    rules={{ required: t("timesheets.daily.taskRequired") }}
                    render={({ field: taskField }) => (
                      <Combobox
                        options={taskOptions}
                        value={taskField.value}
                        disabled={lineLocked}
                        onChange={taskField.onChange}
                      />
                    )}
                  />
                  {form.formState.errors.activities?.[index]?.taskId ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.activities[index]?.taskId?.message}
                    </p>
                  ) : null}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1.5">
                    <Label htmlFor={`daily-start-${index}`}>
                      <span className="text-destructive" aria-hidden>*</span>{" "}
                      {t("timesheets.daily.startTime")}
                    </Label>
                    <Input
                      id={`daily-start-${index}`}
                      type="time"
                      disabled={lineLocked}
                      aria-required
                      {...form.register(`activities.${index}.startTime`, {
                        required: t("timesheets.daily.timeRequired"),
                      })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor={`daily-end-${index}`}>
                      <span className="text-destructive" aria-hidden>*</span>{" "}
                      {t("timesheets.daily.endTime")}
                    </Label>
                    <Input
                      id={`daily-end-${index}`}
                      type="time"
                      disabled={lineLocked}
                      aria-required
                      {...form.register(`activities.${index}.endTime`, {
                        required: t("timesheets.daily.timeRequired"),
                      })}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label>
                    <span className="text-destructive" aria-hidden>*</span>{" "}
                    {t("timesheets.daily.description")}
                  </Label>
                  <Controller
                    name={`activities.${index}.descriptionHtml`}
                    control={form.control}
                    rules={{
                      validate: (value) =>
                        value.replace(/<[^>]*>/g, "").trim().length > 0 ||
                        t("timesheets.daily.descriptionRequired"),
                    }}
                    render={({ field: descriptionField }) => (
                      <RichTextEditor
                        value={descriptionField.value}
                        onChange={descriptionField.onChange}
                        disabled={lineLocked}
                        aria-label={t("timesheets.daily.description")}
                      />
                    )}
                  />
                  {form.formState.errors.activities?.[index]?.descriptionHtml ? (
                    <p className="text-xs text-destructive">
                      {form.formState.errors.activities[index]?.descriptionHtml?.message}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}

        {!locked ? (
          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() => {
              append(emptyLine());
            }}
          >
            <Plus size={16} aria-hidden />
            {t("timesheets.daily.addActivity")}
          </Button>
        ) : null}

        <div className="flex flex-row justify-end gap-2">
          <Button type="button" variant="outline" onClick={requestCancel}>
            {t("timesheets.form.cancel")}
          </Button>
          <Button type="submit" disabled={pending || locked || dayQuery.isPending}>
            {pending ? t("timesheets.form.saving") : t("timesheets.form.save")}
          </Button>
        </div>
      </form>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("timesheets.form.discardTitle")}
        description={t("timesheets.form.discardDescription")}
        confirmLabel={t("timesheets.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          onCancel();
        }}
      />
    </>
  );
}
