"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Combobox, type Option } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  isActionError,
  useDepartmentCreate,
  useDepartmentUpdate,
} from "@/hooks/useDepartments";
import { useUser, useUserList } from "@/hooks/useUsers";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

import {
  DEPARTMENT_MISSING_MESSAGE,
  departmentFieldErrors,
  isDepartmentMissing,
  isPermissionDenied,
  normalizeDepartmentCode,
  reloadRolesAfterDenied,
  type DepartmentFieldErrors,
} from "./department-errors";

type DepartmentFormDrawerProps = {
  mode: "create" | "edit";
  department?: DepartmentDto;
  onClose: () => void;
  onSaved: () => void;
  onMissing: () => void;
};

function PersonPicker({
  value,
  onChange,
  disabled = false,
  invalid = false,
}: {
  value: string | null;
  onChange: (userId: string | null) => void;
  disabled?: boolean;
  invalid?: boolean;
}) {
  const list = useUserList({
    page: 1,
    limit: 100,
    order: "ASC",
    orderBy: "fullName",
    isActive: true,
  });
  const selected = useUser(value ?? "");
  const people = list.data?.items ?? [];
  const options: Option[] = [];

  if (
    selected.data &&
    !people.some((person) => person.userId === selected.data?.userId)
  ) {
    options.push({
      value: selected.data.userId,
      label: selected.data.fullName,
      keywords: [selected.data.email],
    });
  }
  for (const person of people) {
    options.push({
      value: person.userId,
      label: person.fullName,
      keywords: [person.email],
    });
  }

  return (
    <div className="flex items-start gap-2" aria-invalid={invalid || undefined}>
      <Combobox
        className="min-w-0 flex-1"
        value={value ?? ""}
        disabled={disabled}
        isLoading={list.isPending}
        options={options}
        placeholder="Choisir un chef de direction"
        emptyMessage={
          list.isError
            ? "Liste des collaborateurs indisponible."
            : "Aucun collaborateur actif."
        }
        onChange={(next) => onChange(next || null)}
      />
      {value ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          aria-label="Retirer le chef de direction"
          onClick={() => onChange(null)}
        >
          Effacer
        </Button>
      ) : null}
    </div>
  );
}

function FieldMessage({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="text-sm text-destructive" role="alert">
      {message}
    </p>
  );
}

export function DepartmentFormDrawer({
  mode,
  department,
  onClose,
  onSaved,
  onMissing,
}: DepartmentFormDrawerProps) {
  const router = useRouter();
  const createDepartment = useDepartmentCreate();
  const updateDepartment = useDepartmentUpdate();
  const [name, setName] = useState(department?.name ?? "");
  const [code, setCode] = useState(department?.code ?? "");
  const [headUserId, setHeadUserId] = useState<string | null>(
    department?.headUserId ?? null,
  );
  const [fieldErrors, setFieldErrors] = useState<DepartmentFieldErrors>({});
  const [discardOpen, setDiscardOpen] = useState(false);

  const pending = createDepartment.isPending || updateDepartment.isPending;
  const isEdit = mode === "edit";
  const isDirty =
    name !== (department?.name ?? "") ||
    code !== (department?.code ?? "") ||
    headUserId !== (department?.headUserId ?? null);

  function requestClose() {
    if (pending) return;
    if (isDirty) {
      setDiscardOpen(true);
      return;
    }
    onClose();
  }

  function applyError(error: unknown) {
    if (isPermissionDenied(error)) {
      void reloadRolesAfterDenied(() => router.refresh());
      return;
    }
    if (isDepartmentMissing(error)) {
      toast.error(DEPARTMENT_MISSING_MESSAGE);
      onMissing();
      return;
    }
    if (isActionError(error)) {
      setFieldErrors(departmentFieldErrors(error));
      return;
    }
    toast.error(error instanceof Error ? error.message : "Enregistrement impossible.");
  }

  function submit() {
    const trimmedName = name.trim();
    const nextErrors: DepartmentFieldErrors = {};
    if (!trimmedName) nextErrors.name = "Le nom est obligatoire.";
    if (!isEdit && code.length === 0) nextErrors.code = "Le code est obligatoire.";
    if (nextErrors.name || nextErrors.code) {
      setFieldErrors(nextErrors);
      return;
    }

    const body = { name: trimmedName, headUserId };
    if (isEdit && department) {
      updateDepartment.mutate(
        { id: department.id, body },
        {
          onSuccess: () => {
            toast.success("Direction modifiée.");
            onSaved();
          },
          onError: applyError,
        },
      );
      return;
    }

    createDepartment.mutate(
      { ...body, code },
      {
        onSuccess: () => {
          toast.success("Direction créée.");
          onSaved();
        },
        onError: applyError,
      },
    );
  }

  return (
    <>
      <Drawer
        open
        onOpenChange={(next) => {
          if (!next) requestClose();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <form
            className="flex h-full min-h-0 flex-col"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <DrawerHeader className="border-b border-border px-4">
              <DrawerTitle>
                {isEdit ? "Modifier la direction" : "Nouvelle direction"}
              </DrawerTitle>
              <DrawerDescription>
                {isEdit
                  ? "Le code reste celui de la création."
                  : "Le chef de direction est facultatif."}
              </DrawerDescription>
            </DrawerHeader>
            <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
              <div className="space-y-1.5">
                <Label htmlFor="department-name">Nom</Label>
                <Input
                  id="department-name"
                  value={name}
                  maxLength={120}
                  required
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={
                    fieldErrors.name ? "department-name-error" : undefined
                  }
                  onChange={(event) => {
                    setName(event.target.value);
                    setFieldErrors((current) => ({ ...current, name: undefined }));
                  }}
                />
                <FieldMessage id="department-name-error" message={fieldErrors.name} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="department-code">Code</Label>
                <Input
                  id="department-code"
                  value={code}
                  maxLength={50}
                  required={!isEdit}
                  readOnly={isEdit}
                  disabled={isEdit}
                  autoCapitalize="characters"
                  aria-invalid={Boolean(fieldErrors.code)}
                  aria-describedby="department-code-help department-code-error"
                  onChange={(event) => {
                    setCode(normalizeDepartmentCode(event.target.value));
                    setFieldErrors((current) => ({ ...current, code: undefined }));
                  }}
                />
                <p id="department-code-help" className="text-xs text-muted-foreground">
                  Le code ne pourra plus être changé.
                </p>
                <FieldMessage id="department-code-error" message={fieldErrors.code} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="department-head">Chef de direction</Label>
                <PersonPicker
                  value={headUserId}
                  disabled={pending}
                  invalid={Boolean(fieldErrors.headUserId)}
                  onChange={(next) => {
                    setHeadUserId(next);
                    setFieldErrors((current) => ({
                      ...current,
                      headUserId: undefined,
                    }));
                  }}
                />
                <FieldMessage
                  id="department-head-error"
                  message={fieldErrors.headUserId}
                />
              </div>
              {fieldErrors.form ? (
                <p className="text-sm text-destructive" role="alert">
                  {fieldErrors.form}
                </p>
              ) : null}
            </div>
            <DrawerFooter className="flex-row justify-end gap-2">
              <Button type="button" variant="outline" onClick={requestClose}>
                Annuler
              </Button>
              <Button type="submit" disabled={pending}>
                {pending ? "Enregistrement…" : isEdit ? "Enregistrer" : "Créer"}
              </Button>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={discardOpen}
        onOpenChange={setDiscardOpen}
        title="Abandonner les modifications ?"
        description="Les changements non enregistrés seront perdus."
        confirmLabel="Abandonner"
        confirmVariant="destructive"
        onConfirm={() => {
          setDiscardOpen(false);
          onClose();
        }}
      />
    </>
  );
}
