"use client";

import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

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
import { Label } from "@/components/ui/label";
import { useRoleAssignmentCreate } from "@/hooks/useRoleAssignments";
import { useRoleList } from "@/hooks/useRoles";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { roleLabel } from "@/lib/rbac/roles";

type FormValues = {
  roleIds: string[];
};

type DrawerRoleAssignmentFormProps = {
  open: boolean;
  userId: string;
  assignedRoleIds: readonly string[];
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

export function DrawerRoleAssignmentForm({
  open,
  userId,
  assignedRoleIds,
  onOpenChange,
  onSaved,
}: DrawerRoleAssignmentFormProps) {
  const createMutation = useRoleAssignmentCreate(userId);
  const rolesQuery = useRoleList(open);
  const [discardOpen, setDiscardOpen] = useState(false);
  const assigned = new Set(assignedRoleIds);

  const roleOptions: Option[] =
    rolesQuery.data?.data?.map((role) => ({
      value: role.id,
      label: roleLabel(role.code),
      disabled: assigned.has(role.id),
      keywords: [role.code, role.name],
    })) ?? [];

  const {
    control,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    defaultValues: {
      roleIds: [],
    },
  });

  const pending = createMutation.isPending;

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
    const toastId = toast.loading(t("people.roleAssignments.form.saving"));
    let createdCount = 0;

    for (const roleId of values.roleIds) {
      const res = await createMutation.mutateAsync({
        roleId,
        scopeType: "GLOBAL",
      });
      if (res.error) {
        applyApiMutationError({
          res,
          toastId,
          fallbackMessage: t("errors.users.profile"),
        });
        if (createdCount > 0) onSaved();
        return;
      }
      createdCount += 1;
    }

    toast.success(
      createdCount > 1
        ? t("people.roleAssignments.createdMany")
        : t("people.roleAssignments.created"),
      { id: toastId },
    );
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
          <form
            key={open ? "open" : "closed"}
            className="flex h-full min-h-0 flex-col"
            onSubmit={onSubmit}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>{t("people.roleAssignments.form.title")}</DrawerTitle>
              <DrawerDescription>
                {t("people.roleAssignments.form.hint")}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="assignment-roles">
                  <span className="text-destructive" aria-hidden>
                    *
                  </span>{" "}
                  {t("people.form.roles")}
                </Label>
                <Controller
                  name="roleIds"
                  control={control}
                  rules={{
                    validate: (value) =>
                      value.length > 0 || t("people.form.rolesRequired"),
                  }}
                  render={({ field }) => (
                    <Combobox
                      multiple
                      value={field.value}
                      options={roleOptions}
                      isLoading={rolesQuery.isPending}
                      disabled={pending}
                      placeholder={t("people.form.rolesPlaceholder")}
                      onChange={field.onChange}
                    />
                  )}
                />
                {errors.roleIds ? (
                  <p className="text-sm text-destructive" role="alert">
                    {errors.roleIds.message}
                  </p>
                ) : null}
              </div>
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={requestClose}
                disabled={pending}
              >
                {t("people.form.cancel")}
              </Button>
              <Button type="submit" disabled={pending}>
                {pending
                  ? t("people.roleAssignments.form.saving")
                  : t("people.roleAssignments.form.save")}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title={t("people.roleAssignments.form.discardTitle")}
        description={t("people.roleAssignments.form.discardDescription")}
        confirmLabel={t("people.roleAssignments.form.discardConfirm")}
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          close();
        }}
      />
    </>
  );
}
