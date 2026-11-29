"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { DepartmentHeadPicker } from "@/components/features/organization/departments/DepartmentHeadPicker";
import { normalizeDepartmentCode } from "@/components/features/organization/departments/department-code";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  useDepartmentCreate,
  useDepartmentUpdate,
} from "@/hooks/useDepartments";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  isPermissionDenied,
  refreshAppSessionAfterDenied,
} from "@/lib/api/permission-denied";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

type DrawerDepartmentFormProps = {
  open: boolean;
  department?: DepartmentDto | null;
  onOpenChange: (open: boolean) => void;
  onSaved: (department: DepartmentDto) => void;
  onMissing: () => void;
};

type FormValues = {
  name: string;
  code: string;
  headUserId: string | null;
};

export function DrawerDepartmentForm({
  open,
  department,
  onOpenChange,
  onSaved,
  onMissing,
}: DrawerDepartmentFormProps) {
  const router = useRouter();
  const createDepartment = useDepartmentCreate();
  const updateDepartment = useDepartmentUpdate();
  const isEdit = Boolean(department);
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: department?.name ?? "",
      code: department?.code ?? "",
      headUserId: department?.headUserId ?? null,
    },
  });

  const pending = createDepartment.isPending || updateDepartment.isPending;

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
    const name = values.name.trim();
    const body = { name, headUserId: values.headUserId };
    const toastId = toast.loading(
      isEdit
        ? t("org.department.form.updating")
        : t("org.department.form.creating"),
    );
    const res =
      isEdit && department
        ? await updateDepartment.mutateAsync({ id: department.id, body })
        : await createDepartment.mutateAsync({ ...body, code: values.code });

    if (res.error) {
      toast.error(getApiErrorMessage(res, t("errors.departments.save")), {
        id: toastId,
      });
      if (isPermissionDenied(res)) {
        void refreshAppSessionAfterDenied(() => router.refresh());
      }
      if (res.code === ErrorCode.RESOURCE_NOT_FOUND) {
        onMissing();
        close();
      }
      return;
    }

    toast.success(
      isEdit ? t("org.department.updated") : t("org.department.created"),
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
          <form
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit
                  ? t("org.department.form.editTitle")
                  : t("org.department.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? t("org.department.form.editHint")
                  : t("org.department.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="department-name">Nom</Label>
                <Input
                  id="department-name"
                  maxLength={120}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "department-name-error" : undefined
                  }
                  {...register("name", {
                    required: t("org.department.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("org.department.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p
                    id="department-name-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="department-code">Code</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("org.department.form.codeHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-100010" side="top">
                      {t("org.department.form.codeHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="department-code"
                  maxLength={50}
                  readOnly={isEdit}
                  disabled={isEdit}
                  autoCapitalize="characters"
                  aria-invalid={Boolean(errors.code)}
                  aria-describedby={
                    errors.code ? "department-code-error" : undefined
                  }
                  {...register("code", {
                    required: isEdit
                      ? false
                      : t("org.department.codeRequired"),
                    onChange: (event) => {
                      event.target.value = normalizeDepartmentCode(
                        event.target.value,
                      );
                    },
                  })}
                />
                {errors.code ? (
                  <p
                    id="department-code-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.code.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="department-head">Chef de direction</Label>
                <Controller
                  name="headUserId"
                  control={control}
                  render={({ field }) => (
                    <DepartmentHeadPicker
                      value={field.value}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("org.department.form.saving")
                  : isEdit
                    ? t("org.department.form.save")
                    : t("org.department.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("org.department.form.discardTitle")}
        description={t("org.department.form.discardDescription")}
        confirmLabel={t("org.department.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}