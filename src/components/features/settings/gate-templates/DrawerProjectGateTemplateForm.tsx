"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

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
import { Skeleton } from "@/components/ui/skeleton";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useProjectGateDefinitionList } from "@/hooks/useProjectGateDefinitions";
import {
  useProjectGateTemplateCreate,
  useProjectGateTemplateUpdate,
} from "@/hooks/useProjectGateTemplates";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { projectPhaseLabel, projectTypeLabel } from "@/lib/projects/project-format";
import type { ProjectGateTemplateDto } from "@/types/dto/projects/project-gate-templates.dto";
import {
  PROJECT_PHASES,
  PROJECT_TYPES,
  type ProjectPhaseDto,
  type ProjectTypeDto,
} from "@/types/dto/projects/projects.dto";

type FormValues = {
  name: string;
  projectType: ProjectTypeDto;
  gatesByPhase: Record<ProjectPhaseDto, string[]>;
};

type DrawerProjectGateTemplateFormProps = {
  open: boolean;
  template?: ProjectGateTemplateDto | null;
  onOpenChange: (open: boolean) => void;
};

function emptyGates(): Record<ProjectPhaseDto, string[]> {
  const gates = {} as Record<ProjectPhaseDto, string[]>;
  for (const phase of PROJECT_PHASES) {
    gates[phase] = [];
  }
  return gates;
}

function gatesFromTemplate(template?: ProjectGateTemplateDto | null): Record<ProjectPhaseDto, string[]> {
  const gates = emptyGates();
  for (const phase of template?.phases ?? []) {
    gates[phase.phase] = phase.gates.map((gate) => gate.id);
  }
  return gates;
}

export function DrawerProjectGateTemplateForm({
  open,
  template,
  onOpenChange,
}: DrawerProjectGateTemplateFormProps) {
  const isEdit = Boolean(template);
  const router = useRouter();
  const create = useProjectGateTemplateCreate();
  const update = useProjectGateTemplateUpdate(template?.id ?? "");
  const catalogQuery = useProjectGateDefinitionList({
    page: 1,
    limit: 100,
    order: "ASC",
    orderBy: "name",
  });
  const catalog = catalogQuery.data?.error ? [] : (catalogQuery.data?.data?.items ?? []);
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: template?.name ?? "",
      projectType: template?.projectType ?? "FIXED_PRICE",
      gatesByPhase: gatesFromTemplate(template),
    },
  });

  const projectType = useWatch({ control, name: "projectType" });
  const gatesByPhase = useWatch({ control, name: "gatesByPhase" });
  const pending = create.isPending || (isEdit && update.isPending);
  const isStaffing = projectType === "STAFFING";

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

  const gateOptions = catalog.map((gate) => ({ value: gate.id, label: gate.name }));

  const onSubmit = handleSubmit(async (values) => {
    const body = {
      name: values.name.trim(),
      projectType: values.projectType,
      phases:
        values.projectType === "STAFFING"
          ? []
          : PROJECT_PHASES.map((phase) => ({
              phase,
              gateIds: values.gatesByPhase[phase] ?? [],
            })),
    };
    const toastId = toast.loading(
      isEdit ? t("admin.gateTemplates.form.saving") : t("admin.gateTemplates.form.creating"),
    );
    const res = isEdit ? await update.mutateAsync(body) : await create.mutateAsync(body);
    if (res.error || !res.data) {
      if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
        toast.dismiss(toastId);
        setError("name", { message: t("errors.projectGateTemplates.nameTaken") });
        return;
      }
      applyApiMutationError({
        res,
        toastId,
        setError,
        router,
        fallbackMessage: t("errors.projectGateTemplates.save"),
      });
      return;
    }
    toast.success(isEdit ? t("admin.gateTemplates.updated") : t("admin.gateTemplates.created"), {
      id: toastId,
    });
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
            key={template?.id ?? "create"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("admin.gateTemplates.form.editTitle")
                  : t("admin.gateTemplates.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? t("admin.gateTemplates.form.editHint")
                  : t("admin.gateTemplates.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="gate-template-name">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("admin.gateTemplates.form.name")}
                </Label>
                <Input
                  id="gate-template-name"
                  maxLength={200}
                  aria-required
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    required: t("admin.gateTemplates.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("admin.gateTemplates.form.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="gate-template-type">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("admin.gateTemplates.form.type")}
                </Label>
                <Controller
                  name="projectType"
                  control={control}
                  rules={{ required: t("admin.gateTemplates.form.typeRequired") }}
                  render={({ field }) => (
                    <Combobox
                      options={PROJECT_TYPES.map((value) => ({
                        value,
                        label: projectTypeLabel(value),
                      }))}
                      value={field.value}
                      onChange={(value) => field.onChange(value as ProjectTypeDto)}
                      placeholder={t("admin.gateTemplates.form.typePlaceholder")}
                    />
                  )}
                />
              </div>

              {isStaffing ? (
                <p className="text-sm text-muted-foreground">
                  {t("admin.gateTemplates.form.staffingHint")}
                </p>
              ) : (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-medium">
                    {t("admin.gateTemplates.form.phases")}
                  </legend>
                  <p className="text-xs text-muted-foreground">
                    {t("admin.gateTemplates.form.phaseHint")}
                  </p>
                  {catalogQuery.isPending ? (
                    <div className="space-y-2" role="status" aria-label={t("layout.loading")}>
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                    </div>
                  ) : catalog.length === 0 ? (
                    <div className="space-y-2 rounded-lg border border-border p-3">
                      <p className="text-sm text-muted-foreground">
                        {t("admin.gateTemplates.form.catalogEmpty")}
                      </p>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => {
                          close();
                          router.push("/admin/project-gate-templates?tab=gates");
                        }}
                      >
                        {t("admin.gateTemplates.form.openGates")}
                      </Button>
                    </div>
                  ) : (
                    PROJECT_PHASES.map((phase) => (
                      <div key={phase} className="space-y-1.5">
                        <Label>{projectPhaseLabel(phase)}</Label>
                        <Combobox
                          multiple
                          options={gateOptions}
                          value={gatesByPhase[phase] ?? []}
                          onChange={(gateIds) =>
                            setValue(
                              "gatesByPhase",
                              { ...gatesByPhase, [phase]: gateIds },
                              { shouldDirty: true },
                            )
                          }
                          placeholder={t("admin.gateTemplates.form.phasePlaceholder")}
                          emptyMessage={t("admin.gateTemplates.form.phaseEmpty")}
                          popoverClassName="z-[100020]"
                        />
                      </div>
                    ))
                  )}
                </fieldset>
              )}
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("admin.gateTemplates.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? isEdit
                    ? t("admin.gateTemplates.form.saving")
                    : t("admin.gateTemplates.form.creating")
                  : isEdit
                    ? t("admin.gateTemplates.form.save")
                    : t("admin.gateTemplates.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("admin.gateTemplates.form.discardTitle")}
        description={t("admin.gateTemplates.form.discardDescription")}
        confirmLabel={t("admin.gateTemplates.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={close}
      />
    </>
  );
}
