"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm, type UseFormSetError } from "react-hook-form";
import { toast } from "sonner";

import { ProjectMemberUserPicker } from "@/components/features/projects/ProjectMemberUserPicker";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DatePicker } from "@/components/ui/date-picker";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject } from "@/hooks/useProjects";
import { useTask, useTaskStatusUpdate, useTaskUpdate } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { applyTaskFormApiErrors } from "@/lib/projects/task-form-api-errors";
import { canWorkOnTask } from "@/lib/projects/task-access";
import { taskStatusLabel } from "@/lib/projects/task-format";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { useSessionUser } from "@/store/sessionUserStore";
import {
  TASK_STATUSES,
  type TaskStatusDto,
} from "@/types/dto/projects/tasks.dto";

type FormValues = {
  title: string;
  assigneeId: string | null;
  dueDate: string | null;
  status: TaskStatusDto;
};

type DrawerProjectTaskEditProps = {
  taskId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permissionsSnapshot: EffectivePermissionLike[];
};

export function DrawerProjectTaskEdit({
  taskId,
  open,
  onOpenChange,
  permissionsSnapshot,
}: DrawerProjectTaskEditProps) {
  const session = useSessionUser();
  const [discardOpen, setDiscardOpen] = useState(false);
  const detailQuery = useTask(taskId, open && Boolean(taskId));
  const task = detailQuery.data?.error ? null : detailQuery.data?.data;
  const projectQuery = useProject(task?.projectId ?? "", open && Boolean(task?.projectId));
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canManageFields = useCanManageProject(project?.pmUserId, permissionsSnapshot);
  const canChangeStatus = canWorkOnTask(task, session?.userId ?? "", canManageFields);

  const updateTask = useTaskUpdate(taskId ?? "");
  const statusUpdate = useTaskStatusUpdate();

  const pending = updateTask.isPending || statusUpdate.isPending;

  const formKey = open && task ? `${task.id}:${task.updatedAt}` : "closed";

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) onOpenChange(false);
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
          {detailQuery.isPending || !task ? (
            <TaskEditSkeleton />
          ) : (
            <TaskEditForm
              key={formKey}
              task={task}
              canManageFields={canManageFields}
              canChangeStatus={canChangeStatus}
              pending={pending}
              onRequestClose={(isDirty) => {
                if (pending) return;
                if (isDirty) {
                  setDiscardOpen(true);
                  return;
                }
                onOpenChange(false);
              }}
              onSubmit={async (values, isDirty, setError) => {
                if (!taskId || !isDirty) {
                  onOpenChange(false);
                  return;
                }
                const toastId = toast.loading(t("projects.tasks.edit.saving"));

                if (canManageFields) {
                  const body: {
                    title?: string;
                    assigneeId?: string | null;
                    dueDate?: string | null;
                  } = {};
                  const nextTitle = values.title.trim();
                  if (nextTitle !== task.title) body.title = nextTitle;
                  if (values.assigneeId !== task.assigneeId) {
                    body.assigneeId = values.assigneeId;
                  }
                  if (values.dueDate !== task.dueDate) {
                    body.dueDate = values.dueDate;
                  }
                  if (Object.keys(body).length > 0) {
                    const res = await updateTask.mutateAsync(body);
                    if (res.error || !res.data) {
                      const handled = applyTaskFormApiErrors(
                        res,
                        setError,
                        t("errors.projects.tasks.update"),
                        toastId,
                      );
                      if (!handled) {
                        applyApiMutationError({
                          res,
                          toastId,
                          setError,
                          fallbackMessage: t("errors.projects.tasks.update"),
                        });
                      }
                      return;
                    }
                  }
                }

                if (canChangeStatus && values.status !== task.status) {
                  const res = await statusUpdate.mutateAsync({
                    taskId,
                    status: values.status,
                  });
                  if (res.error || !res.data) {
                    toast.error(getApiErrorMessage(res, t("errors.projects.tasks.status")), {
                      id: toastId,
                    });
                    return;
                  }
                }

                toast.success(t("projects.tasks.edit.saved"), { id: toastId });
                onOpenChange(false);
              }}
            />
          )}
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("projects.tasks.form.discardTitle")}
        description={t("projects.tasks.form.discardDescription")}
        confirmLabel={t("projects.tasks.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          onOpenChange(false);
        }}
      />
    </>
  );
}

function TaskEditForm({
  task,
  canManageFields,
  canChangeStatus,
  pending,
  onRequestClose,
  onSubmit,
}: {
  task: {
    id: string;
    projectId: string;
    title: string;
    assigneeId: string | null;
    dueDate: string | null;
    status: TaskStatusDto;
  };
  canManageFields: boolean;
  canChangeStatus: boolean;
  pending: boolean;
  onRequestClose: (isDirty: boolean) => void;
  onSubmit: (
    values: FormValues,
    isDirty: boolean,
    setError: UseFormSetError<FormValues>,
  ) => Promise<void>;
}) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      title: task.title,
      assigneeId: task.assigneeId,
      dueDate: task.dueDate,
      status: task.status,
    },
  });

  return (
    <form
      className="flex h-full min-h-0 flex-col"
      onSubmit={handleSubmit((values) => onSubmit(values, isDirty, setError))}
    >
      <DrawerHeader className="border-b border-border px-4">
        <DrawerTitle>{t("projects.tasks.edit.title")}</DrawerTitle>
        <DrawerDescription>{t("projects.tasks.edit.hint")}</DrawerDescription>
      </DrawerHeader>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
        <div className="space-y-1.5">
          <Label htmlFor="edit-task-title">
            {canManageFields ? (
              <span className="text-destructive" aria-hidden>
                *{" "}
              </span>
            ) : null}
            {t("projects.tasks.form.name")}
          </Label>
          <Input
            id="edit-task-title"
            maxLength={300}
            disabled={!canManageFields || pending}
            aria-required={canManageFields}
            aria-invalid={Boolean(errors.title)}
            {...register("title", {
              required: canManageFields ? t("projects.tasks.form.nameRequired") : false,
              validate: (value) =>
                !canManageFields ||
                value.trim().length > 0 ||
                t("projects.tasks.form.nameRequired"),
            })}
          />
          {errors.title ? (
            <p className="text-sm text-destructive" role="alert">
              {errors.title.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Label>{t("projects.tasks.form.assignee")}</Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={t("projects.tasks.form.assigneeHelp")}>
                  <CircleHelp size={14} aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent className="z-[100010]">
                {t("projects.tasks.form.assigneeHelp")}
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            name="assigneeId"
            control={control}
            render={({ field }) => (
              <ProjectMemberUserPicker
                projectId={task.projectId}
                value={field.value}
                onChange={field.onChange}
                disabled={!canManageFields || pending}
                placeholder={t("projects.tasks.form.assigneePlaceholder")}
              />
            )}
          />
          {errors.assigneeId ? (
            <p className="text-sm text-destructive" role="alert">
              {errors.assigneeId.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5">
            <Label>{t("projects.tasks.form.dueDate")}</Label>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" aria-label={t("projects.tasks.form.dueDateHelp")}>
                  <CircleHelp size={14} aria-hidden />
                </button>
              </TooltipTrigger>
              <TooltipContent className="z-[100010]">
                {t("projects.tasks.form.dueDateHelp")}
              </TooltipContent>
            </Tooltip>
          </div>
          <Controller
            name="dueDate"
            control={control}
            render={({ field }) => (
              <DatePicker
                value={field.value ?? undefined}
                onChange={field.onChange}
                disabled={!canManageFields || pending}
              />
            )}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-task-status">{t("projects.tasks.column.status")}</Label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!canChangeStatus || pending}
              >
                <SelectTrigger id="edit-task-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="z-[100010]">
                  {TASK_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {taskStatusLabel(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <DrawerFooter className="flex-row justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={() => onRequestClose(isDirty)}
        >
          {t("projects.tasks.form.cancel")}
        </Button>
        <Button type="submit" disabled={pending || !isDirty}>
          {pending ? t("projects.tasks.edit.saving") : t("projects.tasks.edit.save")}
        </Button>
      </DrawerFooter>
    </form>
  );
}

function TaskEditSkeleton() {
  return (
    <div className="space-y-4 px-4 py-6" role="status" aria-label={t("layout.loading")}>
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}