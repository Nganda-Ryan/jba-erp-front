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
import { useDepartmentList } from "@/hooks/useDepartments";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useRoleAssignmentCreate } from "@/hooks/useRoleAssignments";
import { useRoleList } from "@/hooks/useRoles";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type {
  CreateRoleAssignmentBodyDto,
  RoleScopeType,
} from "@/types/dto/roles/role-assignments.dto";

const SCOPE_OPTIONS: Option[] = [
  { value: "GLOBAL", label: "Global" },
  { value: "DEPARTMENT", label: "Direction" },
  { value: "POLE", label: "Pôle" },
  { value: "PROJECT", label: "Projet" },
];

type FormValues = {
  roleId: string;
  scopeType: RoleScopeType;
  scopeId: string | null;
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
  const departmentsQuery = useDepartmentList();
  const polesQuery = useCompetencyPoleList();

  const roleOptions: Option[] =
    rolesQuery.data?.data?.map((role) => ({
      value: role.id,
      label: `${role.code} - ${role.name}`,
    })) ?? [];

  const {
    control,
    handleSubmit,
    watch,
    register,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues: {
      roleId: "",
      scopeType: "GLOBAL",
      scopeId: null,
    },
  });

  const scopeType = watch("scopeType");

  const scopeOptions: Option[] = (() => {
    if (scopeType === "DEPARTMENT") {
      return (departmentsQuery.data?.data ?? []).map((d) => ({
        value: d.id,
        label: d.name,
      }));
    }
    if (scopeType === "POLE") {
      return (polesQuery.data?.data ?? []).map((p) => ({
        value: p.id,
        label: p.name,
      }));
    }
    return [];
  })();

  function close() {
    onOpenChange(false);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Nouvelle affectation de rôle</DrawerTitle>
        </DrawerHeader>
        <form
          className="flex flex-col gap-4 px-4 pb-2"
          onSubmit={handleSubmit((values) => {
            const body: CreateRoleAssignmentBodyDto = {
              roleId: values.roleId,
              scopeType: values.scopeType,
              scopeId:
                values.scopeType === "GLOBAL" ? null : values.scopeId,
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
          })}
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

          <div className="space-y-1.5">
            <Label htmlFor="assignment-scope-type">Périmètre</Label>
            <Controller
              name="scopeType"
              control={control}
              render={({ field }) => (
                <Combobox
                  options={SCOPE_OPTIONS}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          {scopeType !== "GLOBAL" && scopeType !== "PROJECT" ? (
            <div className="space-y-1.5">
              <Label>Cible du périmètre</Label>
              <Controller
                name="scopeId"
                control={control}
                rules={{ required: "Périmètre requis" }}
                render={({ field }) => (
                  <Combobox
                    options={scopeOptions}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    placeholder="Sélectionner"
                  />
                )}
              />
            </div>
          ) : null}

          {scopeType === "PROJECT" ? (
            <div className="space-y-1.5">
              <Label htmlFor="project-scope-id">Identifiant projet</Label>
              <input
                id="project-scope-id"
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                {...register("scopeId", { required: "Projet requis" })}
              />
            </div>
          ) : null}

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