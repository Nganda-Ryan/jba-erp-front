"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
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
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useGateTaskCreate } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import {
  EMPTY_TASK_DESCRIPTION_HTML,
  descriptionForApi,
} from "@/lib/projects/task-description";
import { applyTaskFormApiErrors } from "@/lib/projects/task-form-api-errors";

type FormValues = {
  title: string;
  description: string;
  assigneeId: string | null;
  dueDate: string | null;
};

type DrawerProjectTaskFormProps = {
  projectId: string;
  gateId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DrawerProjectTaskForm({
  projectId,
  gateId,
  open,
  onOpenChange,
}: DrawerProjectTaskFormProps) {
  const create = useGateTaskCreate(gateId);
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      title: "",
      description: EMPTY_TASK_DESCRIPTION_HTML,
      assigneeId: null,
      dueDate: null,
    },
  });

  const pending = create.isPending;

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
    const toastId = toast.loading(t("projects.tasks.form.creating"));
    const description = descriptionForApi(values.description);
    const res = await create.mutateAsync({
      title: values.title.trim(),
      ...(description ? { description } : {}),
      ...(values.assigneeId ? { assigneeId: values.assigneeId } : {}),
      ...(values.dueDate ? { dueDate: values.dueDate } : {}),
    });
    if (res.error || !res.data) {
      if (
        !applyTaskFormApiErrors(res, setError, t("errors.projects.tasks.save"), toastId)
      ) {
        applyApiMutationError({
          res,
          toastId,
          setError,
          fallbackMessage: t("errors.projects.tasks.save"),
        });
      }
      return;
    }
    toast.success(t("projects.tasks.created"), { id: toastId });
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
          <form
            key={open ? "open" : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("projects.tasks.form.title")}</DrawerTitle>
              <DrawerDescription>{t("projects.tasks.form.hint")}</DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="task-title">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("projects.tasks.form.name")}
                </Label>
                <Input
                  id="task-title"
                  maxLength={200}
                  aria-required
                  aria-invalid={Boolean(errors.title)}
                  aria-describedby={errors.title ? "task-title-error" : undefined}
                  {...register("title", {
                    required: t("projects.tasks.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("projects.tasks.form.nameRequired"),
                  })}
                />
                {errors.title ? (
                  <p id="task-title-error" className="text-sm text-destructive" role="alert">
                    {errors.title.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="task-assignee">{t("projects.tasks.form.assignee")}</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("projects.tasks.form.assigneeHelp")}
                      >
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
                      projectId={projectId}
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                      enabled={open}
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
                      <button
                        type="button"
                        aria-label={t("projects.tasks.form.dueDateHelp")}
                      >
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
                      disabled={pending}
                    />
                  )}
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="task-description">
                    {t("projects.tasks.form.description")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        aria-label={t("projects.tasks.form.descriptionHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-[100010]">
                      {t("projects.tasks.form.descriptionHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="description"
                  control={control}
                  render={({ field }) => (
                    <RichTextEditor
                      id="task-description"
                      value={field.value}
                      aria-label={t("projects.tasks.form.description")}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("projects.tasks.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? t("projects.tasks.form.saving") : t("projects.tasks.form.create")}
              </Button>
            </DrawerFooter>
          </form>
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
          close();
        }}
      />
    </>
  );
}