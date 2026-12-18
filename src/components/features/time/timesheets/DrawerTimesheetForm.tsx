"use client";

import { useEffect, useMemo, useState } from "react";
import { CircleHelp, Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import {
  applyTimesheetFormApiErrors,
  type TimesheetFormValues,
} from "@/components/features/time/timesheets/timesheet-form-api-errors";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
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
import { useProjectList } from "@/hooks/useProjects";
import { useTaskList } from "@/hooks/useTasks";
import { useTimesheetCreate, useTimesheetUpdate } from "@/hooks/useTimesheets";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { timesheetTaskStatusLabel } from "@/lib/timesheets/timesheet-task-status-label";
import type { TimesheetDto } from "@/types/dto/timesheets/timesheets.dto";

const NONE_TASK = "__none__";

const emptyTaskLine = (): TimesheetFormValues["tasks"][number] => ({
  taskId: null,
  hours: 4,
  status: "IN_PROGRESS",
});

function toFormTasks(timesheet: TimesheetDto): TimesheetFormValues["tasks"] {
  if (timesheet.tasks.length === 0) return [emptyTaskLine()];
  return timesheet.tasks.map((line) => ({
    taskId: line.taskId,
    hours: line.hours,
    status: line.status,
  }));
}

export function DrawerTimesheetForm({
  open,
  onOpenChange,
  editing,
  defaultWorkDate,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: TimesheetDto | null;
  defaultWorkDate?: string;
}) {
  const isEdit = Boolean(editing);
  const createMutation = useTimesheetCreate();
  const updateMutation = useTimesheetUpdate(editing?.id ?? "");
  const projectsQuery = useProjectList({ limit: 100, orderBy: "name", order: "ASC" }, open);
  const projects = projectsQuery.data?.error ? [] : (projectsQuery.data?.data?.items ?? []);
  const [discardOpen, setDiscardOpen] = useState(false);

  const defaultValues = useMemo(
    (): TimesheetFormValues => ({
      projectId: editing?.projectId ?? "",
      workDate: editing?.workDate ?? defaultWorkDate ?? "",
      tasks: editing ? toFormTasks(editing) : [emptyTaskLine()],
    }),
    [defaultWorkDate, editing],
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm<TimesheetFormValues>({
    defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "tasks",
  });

  useEffect(() => {
    if (open) reset(defaultValues);
  }, [defaultValues, open, reset]);

  const projectId = watch("projectId");
  const tasksQuery = useTaskList(
    { projectId, limit: 100, orderBy: "createdAt", order: "DESC" },
    open && projectId.length > 0,
  );
  const projectTasks = tasksQuery.data?.error ? [] : (tasksQuery.data?.data?.items ?? []);

  const projectOptions: Option[] = projects.map((p) => ({
    value: p.id,
    label: p.name,
  }));

  const taskOptions: Option[] = [
    { value: NONE_TASK, label: t("timesheets.form.taskNone") },
    ...projectTasks.map((task) => ({ value: task.id, label: task.title })),
  ];

  const taskStatusOptions: Option[] = [
    { value: "IN_PROGRESS", label: timesheetTaskStatusLabel("IN_PROGRESS") },
    { value: "DONE", label: timesheetTaskStatusLabel("DONE") },
  ];

  const pending = createMutation.isPending || updateMutation.isPending;

  function requestClose() {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    onOpenChange(false);
  }

  async function onSubmit(values: TimesheetFormValues) {
    const tasks = values.tasks.map((line) => ({
      taskId:
        line.taskId && line.taskId !== NONE_TASK ? line.taskId : null,
      hours: line.hours,
      status: line.status,
    }));

    const toastId = toast.loading(t("timesheets.form.saving"));

    const res = isEdit
      ? await updateMutation.mutateAsync({
          workDate: values.workDate,
          tasks,
        })
      : await createMutation.mutateAsync({
          projectId: values.projectId,
          workDate: values.workDate,
          tasks,
        });

    if (res.error) {
      if (applyTimesheetFormApiErrors(res, setError, toastId)) {
        return;
      }
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.timesheets.save"),
      });
      return;
    }

    toast.success(isEdit ? t("timesheets.updated") : t("timesheets.created"), {
      id: toastId,
    });
    onOpenChange(false);
  }

  return (
    <>
      <Drawer open={open} onOpenChange={(next) => { if (!next) requestClose(); }}>
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
          <form
            key={open ? (editing?.id ?? "create") : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={handleSubmit(onSubmit)}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit ? t("timesheets.form.titleEdit") : t("timesheets.form.titleCreate")}
              </DrawerTitle>
              <p className="text-sm text-muted-foreground">{t("timesheets.form.hint")}</p>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="ts-project">
                  <span className="text-destructive" aria-hidden>*</span>{" "}
                  {t("timesheets.form.project")}
                </Label>
                <Controller
                  name="projectId"
                  control={control}
                  rules={{ required: t("timesheets.form.projectRequired") }}
                  render={({ field }) => (
                    <Combobox
                      options={projectOptions}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={isEdit}
                      placeholder={t("timesheets.form.project")}
                    />
                  )}
                />
                {errors.projectId ? (
                  <p className="text-xs text-destructive">{errors.projectId.message}</p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ts-date">
                  <span className="text-destructive" aria-hidden>*</span>{" "}
                  {t("timesheets.form.workDate")}
                </Label>
                <Controller
                  name="workDate"
                  control={control}
                  rules={{ required: t("timesheets.form.dateRequired") }}
                  render={({ field }) => (
                    <DatePicker
                      id="ts-date"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.workDate ? (
                  <p className="text-xs text-destructive">{errors.workDate.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <Label>
                      <span className="text-destructive" aria-hidden>*</span>{" "}
                      {t("timesheets.form.tasksSection")}
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button type="button" aria-label={t("timesheets.form.hint")}>
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-[100010]">
                        {t("timesheets.form.hint")}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={!projectId}
                    onClick={() => append(emptyTaskLine())}
                  >
                    <Plus size={16} aria-hidden />
                    {t("timesheets.form.addTask")}
                  </Button>
                </div>

                {errors.root ? (
                  <p className="text-xs text-destructive" role="alert">
                    {errors.root.message}
                  </p>
                ) : null}
                {errors.tasks?.message ? (
                  <p className="text-xs text-destructive">{errors.tasks.message}</p>
                ) : null}

                <div className="space-y-3">
                  {fields.map((field, index) => (
                    <div
                      key={field.id}
                      className="space-y-3 rounded-lg border border-border p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-foreground">
                          {t("timesheets.form.taskLine").replace("{n}", String(index + 1))}
                        </p>
                        {fields.length > 1 ? (
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label={t("timesheets.form.removeTask")}
                            onClick={() => remove(index)}
                          >
                            <Trash2 size={16} className="text-destructive" aria-hidden />
                          </Button>
                        ) : null}
                      </div>

                      <div className="space-y-1.5">
                        <Label>{t("timesheets.form.task")}</Label>
                        <Controller
                          name={`tasks.${index}.taskId`}
                          control={control}
                          render={({ field: taskField }) => (
                            <Combobox
                              options={taskOptions}
                              value={taskField.value ?? NONE_TASK}
                              onChange={(value) =>
                                taskField.onChange(value === NONE_TASK ? null : value)
                              }
                              disabled={!projectId}
                              placeholder={t("timesheets.form.task")}
                            />
                          )}
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label htmlFor={`ts-hours-${index}`}>
                            <span className="text-destructive" aria-hidden>*</span>{" "}
                            {t("timesheets.form.hours")}
                          </Label>
                          <Input
                            id={`ts-hours-${index}`}
                            type="number"
                            step="0.25"
                            min={0.25}
                            max={24}
                            aria-required
                            {...register(`tasks.${index}.hours`, {
                              required: t("timesheets.form.hoursRequired"),
                              valueAsNumber: true,
                              min: {
                                value: 0.25,
                                message: t("timesheets.form.hoursRequired"),
                              },
                              max: {
                                value: 24,
                                message: t("errors.timesheets.dailyHours"),
                              },
                            })}
                          />
                          {errors.tasks?.[index]?.hours ? (
                            <p className="text-xs text-destructive">
                              {errors.tasks[index]?.hours?.message}
                            </p>
                          ) : null}
                        </div>

                        <div className="space-y-1.5">
                          <Label>{t("timesheets.form.taskStatus")}</Label>
                          <Controller
                            name={`tasks.${index}.status`}
                            control={control}
                            render={({ field: statusField }) => (
                              <Combobox
                                options={taskStatusOptions}
                                value={statusField.value}
                                onChange={(value) =>
                                  statusField.onChange(
                                    value as TimesheetFormValues["tasks"][number]["status"],
                                  )
                                }
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2 border-t border-border">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("leave.requests.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("timesheets.form.saving")
                  : isEdit
                    ? t("timesheets.form.save")
                    : t("timesheets.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("timesheets.form.discardTitle")}
        description={t("timesheets.form.discardDescription")}
        confirmLabel={t("timesheets.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          onOpenChange(false);
        }}
      />
    </>
  );
}