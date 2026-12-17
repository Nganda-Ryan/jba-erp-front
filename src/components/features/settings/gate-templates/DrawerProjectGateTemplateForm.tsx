"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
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
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useProjectGateTemplateCreate,
  useProjectGateTemplateUpdate,
} from "@/hooks/useProjectGateTemplates";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { projectGateTypeLabel, projectTypeLabel } from "@/lib/projects/project-format";
import { PROJECT_GATE_TYPES } from "@/types/dto/projects/project-gates.dto";
import type { ProjectGateTemplateDto } from "@/types/dto/projects/project-gate-templates.dto";
import { PROJECT_TYPES, type ProjectTypeDto } from "@/types/dto/projects/projects.dto";

type FormValues = {
  name: string;
  projectType: ProjectTypeDto;
  selectedGates: string[];
  documents: Record<string, string[]>;
};

type DrawerProjectGateTemplateFormProps = {
  open: boolean;
  template?: ProjectGateTemplateDto | null;
  onOpenChange: (open: boolean) => void;
};

function documentsFromTemplate(template?: ProjectGateTemplateDto | null): Record<string, string[]> {
  const documents: Record<string, string[]> = {};
  for (const gate of PROJECT_GATE_TYPES) {
    documents[gate] = [];
  }
  if (!template) return documents;
  for (const gate of template.gates) {
    documents[gate.gateType] = [...gate.requiredDocuments];
  }
  return documents;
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
      name: template?.name ?? "",
      projectType: template?.projectType ?? "FIXED_PRICE",
      selectedGates: template?.gates.map((gate) => gate.gateType) ?? ["CONTRACT_SIGNED"],
      documents: documentsFromTemplate(template),
    },
  });

  const selectedGates = watch("selectedGates");
  const documents = watch("documents");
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

  function toggleGate(gateType: string, checked: boolean) {
    const next = checked
      ? [...selectedGates, gateType]
      : selectedGates.filter((value) => value !== gateType);
    setValue("selectedGates", next, { shouldDirty: true, shouldValidate: true });
  }

  const onSubmit = handleSubmit(async (values) => {
    if (values.selectedGates.length === 0) {
      setError("selectedGates", { message: t("admin.gateTemplates.form.gatesRequired") });
      return;
    }
    const body = {
      name: values.name.trim(),
      projectType: values.projectType,
      gates: PROJECT_GATE_TYPES.filter((gateType) => values.selectedGates.includes(gateType)).map(
        (gateType) => ({
          gateType,
          requiredDocuments: (values.documents[gateType] ?? [])
            .map((name) => name.trim())
            .filter((name) => name.length > 0),
        }),
      ),
    };
    const toastId = toast.loading(
      isEdit ? t("admin.gateTemplates.form.saving") : t("admin.gateTemplates.form.creating"),
    );
    const res = isEdit
      ? await update.mutateAsync(body)
      : await create.mutateAsync(body);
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
    toast.success(
      isEdit ? t("admin.gateTemplates.updated") : t("admin.gateTemplates.created"),
      { id: toastId },
    );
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

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("admin.gateTemplates.form.gates")}
                </legend>
                {errors.selectedGates ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.selectedGates.message}
                  </p>
                ) : null}
                {PROJECT_GATE_TYPES.map((gateType) => {
                  const checked = selectedGates.includes(gateType);
                  return (
                    <div key={gateType} className="space-y-2 rounded-lg border border-border p-3">
                      <label className="flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(event) => toggleGate(gateType, event.target.checked)}
                        />
                        {projectGateTypeLabel(gateType)}
                      </label>
                      {checked ? (
                        <div className="space-y-2 pl-6">
                          <p className="text-xs text-muted-foreground">
                            {t("admin.gateTemplates.form.documents")}
                          </p>
                          {(documents[gateType] ?? []).map((value, index) => (
                            <div key={`${gateType}-${index}`} className="flex gap-2">
                              <Input
                                value={value}
                                maxLength={100}
                                aria-label={t("admin.gateTemplates.form.documentName")}
                                onChange={(event) => {
                                  const next = [...(documents[gateType] ?? [])];
                                  next[index] = event.target.value;
                                  setValue(
                                    "documents",
                                    { ...documents, [gateType]: next },
                                    { shouldDirty: true },
                                  );
                                }}
                              />
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="shrink-0"
                                aria-label={t("admin.gateTemplates.form.documentRemove")}
                                onClick={() => {
                                  const next = (documents[gateType] ?? []).filter(
                                    (_, itemIndex) => itemIndex !== index,
                                  );
                                  setValue(
                                    "documents",
                                    { ...documents, [gateType]: next },
                                    { shouldDirty: true },
                                  );
                                }}
                              >
                                <Trash2 size={16} className="text-destructive" aria-hidden />
                              </Button>
                            </div>
                          ))}
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setValue(
                                "documents",
                                {
                                  ...documents,
                                  [gateType]: [...(documents[gateType] ?? []), ""],
                                },
                                { shouldDirty: true },
                              )
                            }
                          >
                            <Plus size={16} aria-hidden />
                            {t("admin.gateTemplates.form.documentAdd")}
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </fieldset>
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
