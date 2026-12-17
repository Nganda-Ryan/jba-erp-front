"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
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
  useProjectGateDefinitionCreate,
  useProjectGateDefinitionUpdate,
} from "@/hooks/useProjectGateDefinitions";
import { t } from "@/i18n/t";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { ProjectGateDefinitionDto } from "@/types/dto/projects/project-gate-definitions.dto";

type FormValues = {
  name: string;
  description: string;
};

type DrawerProjectGateDefinitionFormProps = {
  open: boolean;
  definition?: ProjectGateDefinitionDto | null;
  onOpenChange: (open: boolean) => void;
};

export function DrawerProjectGateDefinitionForm({
  open,
  definition,
  onOpenChange,
}: DrawerProjectGateDefinitionFormProps) {
  const isEdit = Boolean(definition);
  const router = useRouter();
  const create = useProjectGateDefinitionCreate();
  const update = useProjectGateDefinitionUpdate(definition?.id ?? "");
  const [discardOpen, setDiscardOpen] = useState(false);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: definition?.name ?? "",
      description: definition?.description ?? "",
    },
  });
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
    const description = values.description.trim();
    const toastId = toast.loading(
      isEdit ? t("admin.gateDefinitions.form.saving") : t("admin.gateDefinitions.form.creating"),
    );
    const res = isEdit
      ? await update.mutateAsync({
          name: values.name.trim(),
          description: description.length > 0 ? description : null,
        })
      : await create.mutateAsync({
          name: values.name.trim(),
          description: description.length > 0 ? description : undefined,
        });
    if (res.error || !res.data) {
      if (res.code === ErrorCode.RESOURCE_ALREADY_EXISTS) {
        toast.dismiss(toastId);
        setError("name", { message: t("errors.projectGateDefinitions.nameTaken") });
        return;
      }
      applyApiMutationError({
        res,
        toastId,
        setError,
        router,
        fallbackMessage: t("errors.projectGateDefinitions.save"),
      });
      return;
    }
    toast.success(
      isEdit ? t("admin.gateDefinitions.updated") : t("admin.gateDefinitions.created"),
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
          <form className="flex h-full min-h-0 flex-col" onSubmit={onSubmit}>
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("admin.gateDefinitions.form.editTitle")
                  : t("admin.gateDefinitions.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? t("admin.gateDefinitions.form.editHint")
                  : t("admin.gateDefinitions.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="gate-definition-name">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("admin.gateDefinitions.form.name")}
                </Label>
                <Input
                  id="gate-definition-name"
                  maxLength={100}
                  aria-required
                  aria-invalid={Boolean(errors.name)}
                  {...register("name", {
                    required: t("admin.gateDefinitions.form.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("admin.gateDefinitions.form.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="gate-definition-description">
                  {t("admin.gateDefinitions.form.description")}
                </Label>
                <textarea
                  id="gate-definition-description"
                  maxLength={500}
                  rows={3}
                  className="w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1.5 text-base outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm dark:bg-input/30"
                  {...register("description")}
                />
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                {t("admin.gateDefinitions.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? isEdit
                    ? t("admin.gateDefinitions.form.saving")
                    : t("admin.gateDefinitions.form.creating")
                  : isEdit
                    ? t("admin.gateDefinitions.form.save")
                    : t("admin.gateDefinitions.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("admin.gateDefinitions.form.discardTitle")}
        description={t("admin.gateDefinitions.form.discardDescription")}
        confirmLabel={t("admin.gateDefinitions.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={close}
      />
    </>
  );
}
