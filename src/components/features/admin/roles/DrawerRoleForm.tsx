"use client";

import { forwardRef, useImperativeHandle, useRef, useState } from "react";
import { CircleHelp } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PermissionChecklist } from "@/components/features/admin/roles/PermissionChecklist";
import { applyRoleFormApiErrors } from "@/components/features/admin/roles/role-form-api-errors";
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
import { useCan } from "@/hooks/useCan";
import { usePermissionCatalog } from "@/hooks/usePermissionCatalog";
import { useRole, useRoleCreate, useRoleUpdate } from "@/hooks/useRoles";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { t } from "@/i18n/t";
import type { PermissionCatalogResponseDto } from "@/types/dto/permissions/permission-catalog.dto";
import type { RoleDto } from "@/types/dto/roles/roles.dto";

export type RoleFormFieldsHandle = {
  requestClose: () => void;
};

const CODE_PATTERN = /^[A-Z][A-Z0-9_]{1,49}$/;

type DrawerRoleFormProps = {
  open: boolean;
  role?: RoleDto | null;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

type FormValues = {
  code: string;
  name: string;
  description: string;
  permissions: string[];
};

type RoleFormFieldsProps = {
  sourceRole: RoleDto | null | undefined;
  catalog: PermissionCatalogResponseDto | null;
  catalogPending: boolean;
  catalogForbidden: boolean;
  formLoading: boolean;
  isEdit: boolean;
  onClose: () => void;
  onSaved: () => void;
};

const RoleFormFields = forwardRef<RoleFormFieldsHandle, RoleFormFieldsProps>(
  function RoleFormFields(
    {
      sourceRole,
      catalog,
      catalogPending,
      catalogForbidden,
      formLoading,
      isEdit,
      onClose,
      onSaved,
    },
    ref,
  ) {
  const router = useRouter();
  const createRole = useRoleCreate();
  const updateRole = useRoleUpdate();
  const [discardOpen, setDiscardOpen] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      code: sourceRole?.code ?? "",
      name: sourceRole?.name ?? "",
      description: sourceRole?.description ?? "",
      permissions: sourceRole?.permissions ?? [],
    },
  });

  const roleCodeForSalary = watch("code").trim() || sourceRole?.code || "";
  const pending = createRole.isPending || updateRole.isPending;
  const isSystemRole = Boolean(sourceRole?.isSystem);

  function requestClose() {
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    onClose();
  }

  useImperativeHandle(ref, () => ({ requestClose }), [isDirty]);

  async function onSubmit(values: FormValues) {
    if (isSystemRole) return;

    const toastId = toast.loading(
      isEdit ? t("admin.roles.form.updating") : t("admin.roles.form.creating"),
    );

    if (isEdit && sourceRole) {
      const res = await updateRole.mutateAsync({
        id: sourceRole.id,
        body: {
          name: values.name.trim(),
          description: values.description.trim() || null,
          permissions: values.permissions,
        },
      });
      if (res.error) {
        const handled = applyRoleFormApiErrors(res, setError, {
          toastId,
          router,
        });
        if (!handled) toast.error(t("admin.roles.errors.save"), { id: toastId });
        return;
      }
      toast.success(t("admin.roles.form.updated"), { id: toastId });
    } else {
      const res = await createRole.mutateAsync({
        code: values.code.trim(),
        name: values.name.trim(),
        description: values.description.trim() || null,
        permissions: values.permissions,
      });
      if (res.error) {
        const handled = applyRoleFormApiErrors(res, setError, {
          toastId,
          router,
        });
        if (!handled) toast.error(t("admin.roles.errors.save"), { id: toastId });
        return;
      }
      toast.success(t("admin.roles.form.created"), { id: toastId });
    }

    onSaved();
    onClose();
  }

  return (
    <>
      <form
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-2"
        onSubmit={handleSubmit(onSubmit)}
      >
        {isSystemRole ? (
          <div className="rounded-md border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100">
            {t("admin.roles.detail.systemBanner")}
          </div>
        ) : null}

        {!isEdit ? (
          <div className="rounded-md border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
            {t("admin.roles.form.customInfo")}
          </div>
        ) : null}

        {!isEdit ? (
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="role-code">{t("admin.roles.form.code")}</Label>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    aria-label={t("admin.roles.form.codeHelp")}
                  >
                    <CircleHelp size={14} aria-hidden />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="z-[100010]">
                  {t("admin.roles.form.codeHelp")}
                </TooltipContent>
              </Tooltip>
            </div>
            <Input
              id="role-code"
              {...register("code", {
                required: t("admin.roles.form.codeRequired"),
                pattern: {
                  value: CODE_PATTERN,
                  message: t("admin.roles.form.codeInvalid"),
                },
                setValueAs: (v: string) => v.trim().toUpperCase(),
              })}
              autoComplete="off"
              spellCheck={false}
            />
            {errors.code ? (
              <p className="text-sm text-destructive">{errors.code.message}</p>
            ) : null}
          </div>
        ) : null}
        <div className="flex flex-row gap-2">
          <div className="flex flex-col gap-1.5 flex-1">
            <Label htmlFor="role-name">{t("admin.roles.form.name")}</Label>
            <Input
              id="role-name"
              disabled={isSystemRole}
              {...register("name", {
                required: t("admin.roles.form.nameRequired"),
              })}
            />
            {errors.name ? (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5 flex-1">
            <Label htmlFor="role-description">
              {t("admin.roles.form.description")}
            </Label>
            <Input
              id="role-description"
              disabled={isSystemRole}
              {...register("description")}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {formLoading ? (
            <p className="text-sm text-muted-foreground">
              {t("admin.roles.detail.loading")}
            </p>
          ) : catalog ? (
            <Controller
              name="permissions"
              control={control}
              rules={{
                validate: (perms) =>
                  perms.length > 0 || t("admin.roles.form.permissionsRequired"),
              }}
              render={({ field }) => (
                <PermissionChecklist
                  items={catalog.items}
                  domains={catalog.domains}
                  modules={catalog.modules}
                  value={field.value}
                  onChange={field.onChange}
                  roleCode={roleCodeForSalary}
                  readOnly={isSystemRole}
                  disabled={isSystemRole}
                  errorMessage={errors.permissions?.message}
                  layout="assign"
                />
              )}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              {catalogForbidden
                ? t("admin.roles.permissions.forbidden")
                : catalogPending
                  ? t("admin.roles.permissions.loading")
                  : t("admin.roles.permissions.loadError")}
            </p>
          )}
        </div>
      </form>

      <DrawerFooter className="flex justify-end flex-row gap-2">
        <Button type="button" variant="outline" onClick={requestClose}>
          {t("admin.roles.form.cancel")}
        </Button>
        <Button
          type="submit"
          disabled={pending || !catalog || formLoading || isSystemRole}
          onClick={handleSubmit(onSubmit)}
        >
          {pending
            ? t("admin.roles.form.saving")
            : isEdit
              ? t("admin.roles.form.save")
              : t("admin.roles.form.create")}
        </Button>
      </DrawerFooter>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("admin.roles.form.discardTitle")}
        description={t("admin.roles.form.discardDescription")}
        confirmLabel={t("admin.roles.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          onClose();
        }}
      />
    </>
  );
  },
);

export function DrawerRoleForm({
  open,
  role,
  onOpenChange,
  onSaved,
}: DrawerRoleFormProps) {
  const canReadCatalog = useCan(CATALOG_PERMISSION.rolesRead);
  const catalogQuery = usePermissionCatalog(open && canReadCatalog);
  const catalog = catalogQuery.data?.error ? null : catalogQuery.data?.data;
  const isEdit = Boolean(role);
  const editId = isEdit ? (role?.id ?? "") : "";
  const detailQuery = useRole(open && isEdit ? editId : "");
  const formFieldsRef = useRef<RoleFormFieldsHandle>(null);
  const sourceRole =
    isEdit && detailQuery.data?.data && !detailQuery.data.error
      ? detailQuery.data.data
      : role;

  const formKey = isEdit
    ? `${editId}-${detailQuery.dataUpdatedAt ?? 0}`
    : "create";

  function close() {
    onOpenChange(false);
  }

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        if (next) onOpenChange(true);
        else formFieldsRef.current?.requestClose();
      }}
    >
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-180">
        <DrawerHeader>
          <DrawerTitle>
            {isEdit
              ? t("admin.roles.form.editTitle")
              : t("admin.roles.form.createTitle")}
          </DrawerTitle>
          <DrawerDescription>
            {isEdit
              ? t("admin.roles.form.editHint")
              : t("admin.roles.form.createHint")}
          </DrawerDescription>
        </DrawerHeader>

        {open ? (
          <RoleFormFields
            ref={formFieldsRef}
            key={formKey}
            sourceRole={sourceRole}
            catalog={catalog ?? null}
            catalogPending={catalogQuery.isPending}
            catalogForbidden={!canReadCatalog}
            formLoading={isEdit && detailQuery.isPending}
            isEdit={isEdit}
            onClose={close}
            onSaved={onSaved}
          />
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}