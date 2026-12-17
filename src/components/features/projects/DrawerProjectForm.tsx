"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ClientAccountPicker } from "@/components/features/clients/ClientAccountPicker";
import { PersonUserPicker } from "@/components/features/people/PersonUserPicker";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { Button } from "@/components/ui/button";
import { Combobox } from "@/components/ui/combobox";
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
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useProjectGateTemplateList } from "@/hooks/useProjectGateTemplates";
import { useProjectCreate, useProjectUpdate } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import {
  normalizeProjectType,
  projectRequiresClient,
  projectRequiresSoldDays,
  projectTypeLabel,
} from "@/lib/projects/project-format";
import {
  PROJECT_TYPES,
  type CreateProjectBodyDto,
  type PatchProjectBodyDto,
  type ProjectDto,
  type ProjectTypeDto,
} from "@/types/dto/projects/projects.dto";

type FormValues = {
  name: string;
  type: ProjectTypeDto;
  gateTemplateId: string | null;
  clientId: string | null;
  pmUserId: string | null;
  soldDays: string;
};

type DrawerProjectFormProps = {
  open: boolean;
  project?: ProjectDto | null;
  onOpenChange: (open: boolean) => void;
  onSaved?: (project: ProjectDto) => void;
};

function defaultSoldDays(project: ProjectDto | null | undefined): string {
  if (project?.soldDays == null) return "";
  return String(project.soldDays);
}

export function DrawerProjectForm({
  open,
  project,
  onOpenChange,
  onSaved,
}: DrawerProjectFormProps) {
  const isEdit = Boolean(project);
  const router = useRouter();
  const create = useProjectCreate();
  const update = useProjectUpdate(project?.id ?? "");
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: project?.name ?? "",
      type: normalizeProjectType(project?.type ?? "FIXED_PRICE") ?? "FIXED_PRICE",
      gateTemplateId: project?.gateTemplateId ?? null,
      clientId: project?.clientId ?? null,
      pmUserId: project?.pmUserId ?? null,
      soldDays: defaultSoldDays(project),
    },
  });

  const projectType = watch("type");
  const templatesQuery = useProjectGateTemplateList(
    {
      page: 1,
      limit: 100,
      order: "ASC",
      orderBy: "name",
      projectType,
    },
    open && !isEdit,
  );
  const templates =
    templatesQuery.data?.error || !templatesQuery.data?.data
      ? []
      : templatesQuery.data.data.items;
  const projectTypeHint =
    projectType === "STAFFING"
      ? t("projects.typeHint.regie")
      : projectType === "FIXED_PRICE"
        ? t("projects.typeHint.forfait")
        : null;

  const pending = create.isPending || (isEdit && update.isPending);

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
    if (projectRequiresClient(values.type) && !values.clientId) {
      setError("clientId", { message: t("projects.form.clientRequired") });
      return;
    }
    if (!values.pmUserId) {
      setError("pmUserId", { message: t("projects.form.managerRequired") });
      return;
    }
    if (!isEdit && !values.gateTemplateId) {
      setError("gateTemplateId", { message: t("projects.form.gateTemplateRequired") });
      return;
    }

    if (isEdit && project) {
      const patch: PatchProjectBodyDto = {
        name: values.name.trim(),
        pmUserId: values.pmUserId,
      };
      if (values.clientId) patch.clientId = values.clientId;
      else if (!projectRequiresClient(values.type)) patch.clientId = null;
      if (projectRequiresSoldDays(values.type)) {
        const soldDays = Number.parseFloat(values.soldDays);
        if (!Number.isFinite(soldDays) || soldDays <= 0) {
          setError("soldDays", { message: t("projects.form.soldDaysRequired") });
          return;
        }
        patch.soldDays = soldDays;
      }
      const toastId = toast.loading(t("projects.form.saving"));
      const res = await update.mutateAsync(patch);
      if (res.error || !res.data) {
        applyApiMutationError({
          res,
          toastId,
          setError,
          router,
          fallbackMessage: t("errors.projects.save"),
        });
        return;
      }
      toast.success(t("projects.updated"), { id: toastId });
      onSaved?.(res.data);
      close();
      return;
    }

    const body: CreateProjectBodyDto = {
      name: values.name.trim(),
      type: values.type,
      pmUserId: values.pmUserId,
      gateTemplateId: values.gateTemplateId!,
    };
    if (values.clientId) body.clientId = values.clientId;
    if (projectRequiresSoldDays(values.type)) {
      const soldDays = Number.parseFloat(values.soldDays);
      if (!Number.isFinite(soldDays) || soldDays <= 0) {
        setError("soldDays", { message: t("projects.form.soldDaysRequired") });
        return;
      }
      body.soldDays = soldDays;
    }
    const toastId = toast.loading(t("projects.form.creating"));
    const res = await create.mutateAsync(body);
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        setError,
        router,
        fallbackMessage: t("errors.projects.save"),
      });
      return;
    }
    const projectId = res.data.id;
    toast.success(t("projects.created"), { id: toastId });
    close();
    router.push(`/projects/${projectId}`);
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
            key={project?.id ?? "create"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit ? t("projects.form.editTitle") : t("projects.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit ? t("projects.form.editHint") : t("projects.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>

            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="project-name">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("projects.form.name")}
                </Label>
                <Input
                  id="project-name"
                  maxLength={200}
                  aria-required
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "project-name-error" : undefined}
                  {...register("name", {
                    required: t("projects.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("projects.form.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p
                    id="project-name-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="project-type">
                    {!isEdit ? (
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>
                    ) : null}{" "}
                    {t("projects.form.type")}
                  </Label>
                  {projectTypeHint ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex text-muted-foreground hover:text-foreground"
                          aria-label={projectTypeHint}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-100010" side="top">
                        {projectTypeHint}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
                {isEdit && project ? (
                  <div className="py-1">
                    <ProjectTypeBadge type={project.type} />
                  </div>
                ) : (
                  <Controller
                    name="type"
                    control={control}
                    rules={{ required: true }}
                    render={({ field }) => (
                      <Combobox
                        options={PROJECT_TYPES.map((value) => ({
                          value,
                          label: projectTypeLabel(value),
                        }))}
                        value={field.value}
                        onChange={(value) => {
                          const nextType = value as ProjectTypeDto;
                          field.onChange(nextType);
                          setValue("soldDays", "", { shouldDirty: true });
                          setValue("gateTemplateId", null, { shouldDirty: true });
                          if (!projectRequiresClient(nextType)) {
                            setValue("clientId", null, { shouldDirty: true });
                          }
                        }}
                        placeholder={t("projects.form.typePlaceholder")}
                      />
                    )}
                  />
                )}
              </div>

              {!isEdit ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="project-gate-template">
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>{" "}
                      {t("projects.form.gateTemplate")}
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex text-muted-foreground hover:text-foreground"
                          aria-label={t("projects.form.gateTemplateHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-100010" side="top">
                        {t("projects.form.gateTemplateHelp")}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Controller
                    name="gateTemplateId"
                    control={control}
                    rules={{ required: t("projects.form.gateTemplateRequired") }}
                    render={({ field }) => (
                      <Combobox
                        options={templates.map((item) => ({
                          value: item.id,
                          label: item.name,
                        }))}
                        value={field.value ?? ""}
                        onChange={(value) => field.onChange(value || null)}
                        isLoading={templatesQuery.isPending}
                        placeholder={t("projects.form.gateTemplatePlaceholder")}
                        emptyMessage={
                          templatesQuery.data?.error
                            ? t("projects.form.gateTemplateUnavailable")
                            : t("projects.form.gateTemplateEmpty")
                        }
                      />
                    )}
                  />
                  {errors.gateTemplateId ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.gateTemplateId.message}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {projectRequiresClient(projectType) ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="project-client">
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>{" "}
                      {t("projects.form.client")}
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex text-muted-foreground hover:text-foreground"
                          aria-label={t("projects.form.clientHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-100010" side="top">
                        {t("projects.form.clientHelp")}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Controller
                    name="clientId"
                    control={control}
                    rules={{
                      validate: (value) =>
                        !projectRequiresClient(projectType) ||
                        value !== null ||
                        t("projects.form.clientRequired"),
                    }}
                    render={({ field }) => (
                      <ClientAccountPicker
                        value={field.value}
                        onChange={field.onChange}
                        disabled={pending}
                      />
                    )}
                  />
                  {errors.clientId ? (
                    <p className="text-sm text-destructive" role="alert">
                      {errors.clientId.message}
                    </p>
                  ) : null}
                </div>
              ) : null}

              {projectRequiresSoldDays(projectType) ? (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Label htmlFor="project-sold-days">
                      <span className="text-destructive" aria-hidden>
                        *
                      </span>{" "}
                      {t("projects.form.soldDays")}
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex text-muted-foreground hover:text-foreground"
                          aria-label={t("projects.form.soldDaysHelp")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-100010" side="top">
                        {t("projects.form.soldDaysHelp")}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="project-sold-days"
                    type="number"
                    min={1}
                    step="0.5"
                    aria-required
                    aria-invalid={Boolean(errors.soldDays)}
                    aria-describedby={
                      errors.soldDays ? "project-sold-days-error" : undefined
                    }
                    {...register("soldDays", {
                      required: t("projects.form.soldDaysRequired"),
                      validate: (value) => {
                        const soldDays = Number.parseFloat(value);
                        return (
                          (Number.isFinite(soldDays) && soldDays > 0) ||
                          t("projects.form.soldDaysRequired")
                        );
                      },
                    })}
                  />
                  {errors.soldDays ? (
                    <p
                      id="project-sold-days-error"
                      className="text-sm text-destructive"
                      role="alert"
                    >
                      {errors.soldDays.message}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="project-manager">
                    <span className="text-destructive" aria-hidden>
                      *
                    </span>{" "}
                    {t("projects.form.manager")}
                  </Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("projects.form.managerHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-100010" side="top">
                      {t("projects.form.managerHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Controller
                  name="pmUserId"
                  control={control}
                  rules={{ required: t("projects.form.managerRequired") }}
                  render={({ field }) => (
                    <PersonUserPicker
                      value={field.value}
                      onChange={field.onChange}
                      disabled={pending}
                      placeholder={t("projects.form.managerPlaceholder")}
                    />
                  )}
                />
                {errors.pmUserId ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.pmUserId.message}
                  </p>
                ) : null}
              </div>
            </div>

            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("projects.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("projects.form.saving")
                  : isEdit
                    ? t("projects.form.save")
                    : t("projects.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("projects.form.discardTitle")}
        description={t("projects.form.discardDescription")}
        confirmLabel={t("projects.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}