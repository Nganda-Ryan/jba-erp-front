"use client";

import { useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { normalizeDepartmentCode } from "@/components/features/organization/departments/department-code";
import { PoleLeadPicker } from "@/components/features/organization/poles/PoleLeadPicker";
import { applyPoleFormApiErrors } from "@/components/features/organization/poles/pole-form-api-errors";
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
import { useDepartmentList } from "@/hooks/useDepartments";
import {
  useCompetencyPoleCreate,
  useCompetencyPoleUpdate,
} from "@/hooks/useCompetencyPoles";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  isPermissionDenied,
  refreshAppSessionAfterDenied,
} from "@/lib/api/permission-denied";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";

type DrawerPoleFormProps = {
  open: boolean;
  pole?: CompetencyPoleDto | null;
  defaultDepartmentId?: string | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
  onMissing: () => void;
};

type FormValues = {
  name: string;
  code: string;
  departmentId: string;
  leadUserId: string | null;
};

export function DrawerPoleForm({
  open,
  pole,
  defaultDepartmentId,
  onOpenChange,
  onSaved,
  onMissing,
}: DrawerPoleFormProps) {
  const router = useRouter();
  const createPole = useCompetencyPoleCreate();
  const updatePole = useCompetencyPoleUpdate();
  const departmentsQuery = useDepartmentList();
  const departments = departmentsQuery.data?.data ?? [];
  const isEdit = Boolean(pole);
  const [discardOpen, setDiscardOpen] = useState(false);

  const memberList = useUserList(
    {
      page: 1,
      limit: 1,
      poleId: pole?.id,
      order: "ASC",
      orderBy: "fullName",
    },
    Boolean(open && pole?.id),
  );
  const memberCount = memberList.data?.data?.meta.total ?? 0;

  const departmentOptions: Option[] = departments.map((department) => ({
    value: department.id,
    label: department.name,
    keywords: [department.code],
  }));

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      name: pole?.name ?? "",
      code: pole?.code ?? "",
      departmentId: pole?.departmentId ?? defaultDepartmentId ?? "",
      leadUserId: pole?.leadUserId ?? null,
    },
  });

  const watchedLead = watch("leadUserId");
  const leadChanged =
    isEdit &&
    pole &&
    watchedLead !== pole.leadUserId &&
    memberCount > 0;

  const pending = createPole.isPending || updatePole.isPending;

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
    const departmentId = values.departmentId.trim();
    if (!departmentId) {
      setError("departmentId", {
        message: t("org.poles.departmentRequired"),
      });
      return;
    }

    const toastId = toast.loading(
      isEdit ? t("org.poles.form.updating") : t("org.poles.form.creating"),
    );

    const res =
      isEdit && pole
        ? await updatePole.mutateAsync({
            id: pole.id,
            body: { name, leadUserId: values.leadUserId },
          })
        : await createPole.mutateAsync({
            name,
            code: values.code,
            departmentId,
            leadUserId: values.leadUserId,
          });

    if (res.error) {
      if (applyPoleFormApiErrors(res, setError)) {
        toast.dismiss(toastId);
        return;
      }
      toast.error(getApiErrorMessage(res, t("errors.poles.save")), {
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

    let successMessage = isEdit ? t("org.poles.updated") : t("org.poles.created");
    if (leadChanged) {
      successMessage = `${successMessage} ${t("org.poles.form.leadChangeToast")}`;
    }
    toast.success(successMessage, { id: toastId });
    onSaved();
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
                  ? t("org.poles.form.editTitle")
                  : t("org.poles.form.createTitle")}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? t("org.poles.form.editHint")
                  : t("org.poles.form.createHint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="pole-name">Nom</Label>
                <Input
                  id="pole-name"
                  maxLength={120}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={
                    errors.name ? "pole-name-error" : undefined
                  }
                  {...register("name", {
                    required: t("org.poles.nameRequired"),
                    validate: (value) =>
                      value.trim().length > 0 || t("org.poles.nameRequired"),
                  })}
                />
                {errors.name ? (
                  <p
                    id="pole-name-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.name.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="pole-code">Code</Label>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className="inline-flex text-muted-foreground hover:text-foreground"
                        aria-label={t("org.poles.form.codeHelp")}
                      >
                        <CircleHelp size={14} aria-hidden />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent className="z-100010" side="top">
                      {t("org.poles.form.codeHelp")}
                    </TooltipContent>
                  </Tooltip>
                </div>
                <Input
                  id="pole-code"
                  maxLength={50}
                  readOnly={isEdit}
                  disabled={isEdit}
                  autoCapitalize="characters"
                  aria-invalid={Boolean(errors.code)}
                  aria-describedby={
                    errors.code ? "pole-code-error" : undefined
                  }
                  {...register("code", {
                    required: isEdit ? false : t("org.poles.codeRequired"),
                    onChange: (event) => {
                      event.target.value = normalizeDepartmentCode(
                        event.target.value,
                      );
                    },
                  })}
                />
                {errors.code ? (
                  <p
                    id="pole-code-error"
                    className="text-sm text-destructive"
                    role="alert"
                  >
                    {errors.code.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Label htmlFor="pole-department">Direction</Label>
                  {isEdit ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          className="inline-flex text-muted-foreground hover:text-foreground"
                          aria-label={t("org.poles.form.departmentReadonly")}
                        >
                          <CircleHelp size={14} aria-hidden />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent className="z-100010" side="top">
                        {t("org.poles.form.departmentReadonly")}
                      </TooltipContent>
                    </Tooltip>
                  ) : null}
                </div>
                <Controller
                  name="departmentId"
                  control={control}
                  rules={{
                    required: t("org.poles.departmentRequired"),
                  }}
                  render={({ field }) => (
                    <Combobox
                      value={field.value}
                      disabled={isEdit || pending}
                      options={departmentOptions}
                      placeholder={t("org.poles.filterDepartment")}
                      emptyMessage={t("org.poles.departmentRequired")}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.departmentId ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.departmentId.message}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pole-lead">Lead</Label>
                <Controller
                  name="leadUserId"
                  control={control}
                  render={({ field }) => (
                    <PoleLeadPicker
                      value={field.value}
                      disabled={pending}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.leadUserId ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.leadUserId.message}
                  </p>
                ) : null}
              </div>
              {leadChanged ? (
                <p className="rounded-md border border-border bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
                  {t("org.poles.form.leadChangeNotice", undefined, {
                    count: memberCount,
                  })}
                </p>
              ) : null}
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("org.poles.form.saving")
                  : isEdit
                    ? t("org.poles.form.save")
                    : t("org.poles.form.create")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("org.poles.form.discardTitle")}
        description={t("org.poles.form.discardDescription")}
        confirmLabel={t("org.poles.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}