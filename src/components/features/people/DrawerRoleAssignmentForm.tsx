"use client";

import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { useRoleAssignmentCreate } from "@/hooks/useRoleAssignments";
import { useRoleList } from "@/hooks/useRoles";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { CreateRoleAssignmentBodyDto } from "@/types/dto/roles/role-assignments.dto";

type FormValues = {
  roleId: string;
};

type DrawerRoleAssignmentFormProps = {
  open: boolean;
  userId: string;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
};

export function DrawerRoleAssignmentForm({
  open,
  userId,
  onOpenChange,
  onSaved,
}: DrawerRoleAssignmentFormProps) {
  const createMutation = useRoleAssignmentCreate(userId);
  const rolesQuery = useRoleList(open);

  const roleOptions: Option[] =
    rolesQuery.data?.data?.map((role) => ({
      value: role.id,
      label: `${role.code} - ${role.name}`,
    })) ?? [];

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      roleId: "",
    },
  });

  function close() {
    onOpenChange(false);
  }

  function handleFormSubmit(values: FormValues) {
    const body: CreateRoleAssignmentBodyDto = {
      roleId: values.roleId,
      scopeType: "GLOBAL",
    };
    void createMutation.mutateAsync(body).then((res) => {
      if (res.error) {
        toast.error(getApiErrorMessage(res, t("errors.users.profile")));
        return;
      }
      toast.success("Affectation créée.");
      onSaved();
      close();
    });
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Nouvelle affectation de rôle</DrawerTitle>
        </DrawerHeader>
        <form
          className="flex flex-col gap-4 px-4 pb-2"
          onSubmit={handleSubmit(handleFormSubmit)}
        >
          <div className="space-y-1.5">
            <Label htmlFor="assignment-role">Rôle</Label>
            <Controller
              name="roleId"
              control={control}
              rules={{ required: "Rôle requis" }}
              render={({ field }) => (
                <Combobox
                  options={roleOptions}
                  value={field.value}
                  onChange={field.onChange}
                  placeholder="Choisir un rôle"
                />
              )}
            />
            {errors.roleId ? (
              <p className="text-xs text-destructive">{errors.roleId.message}</p>
            ) : null}
          </div>

          <DrawerFooter className="px-0">
            <Button type="button" variant="outline" onClick={close}>
              Annuler
            </Button>
            <Button type="submit" disabled={createMutation.isPending}>
              Enregistrer
            </Button>
          </DrawerFooter>
        </form>
      </DrawerContent>
    </Drawer>
  );
}
