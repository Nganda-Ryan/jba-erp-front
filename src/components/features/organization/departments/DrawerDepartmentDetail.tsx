"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Can } from "@/components/auth/Can";
import { Badge } from "@/components/ui/badge";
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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useDepartment, useDepartmentDelete } from "@/hooks/useDepartments";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { DEPARTMENT_WRITE_ROLES } from "@/lib/rbac/roles";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

function polesDeleteBlockedHint(count: number): string {
  if (count <= 1) return t("org.poles.hint.one");
  return t("org.poles.hint.many", undefined, { count });
}

export function DrawerDepartmentDetail({
  open,
  departmentId,
  onOpenChange,
  onEdit,
  onDeleted,
  onMissing,
}: {
  open: boolean;
  departmentId: string | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (department: DepartmentDto) => void;
  onDeleted: () => void;
  onMissing: () => void;
}) {
  const router = useRouter();
  const id = departmentId ?? "";
  const departmentQuery = useDepartment(id);
  const polesQuery = useCompetencyPoleList(
    { departmentId: id },
    id.length > 0,
  );
  const removeDepartment = useDepartmentDelete();
  const [confirmForId, setConfirmForId] = useState<string | null>(null);
  const reportedMissingFor = useRef<string | null>(null);

  const department =
    departmentQuery.data?.error || !departmentQuery.data?.data
      ? null
      : departmentQuery.data.data;
  const poles =
    polesQuery.data?.error || !polesQuery.data?.data
      ? []
      : polesQuery.data.data;
  const poleCount = poles.length;
  const polesFailed = Boolean(polesQuery.data?.error) || polesQuery.isError;
  const blocked = !polesQuery.isPending && !polesFailed && poleCount > 0;
  const confirmOpen = confirmForId === id && id.length > 0;

  useEffect(() => {
    reportedMissingFor.current = null;
  }, [id]);

  useEffect(() => {
    if (!open || !id) return;
    const res = departmentQuery.data;
    if (!res?.error || res.code !== ErrorCode.RESOURCE_NOT_FOUND) return;
    if (reportedMissingFor.current === id) return;
    reportedMissingFor.current = id;
    toast.error(getApiErrorMessage(res, t("errors.departments.missing")));
    onMissing();
  }, [open, id, departmentQuery.data, onMissing]);

  function close() {
    setConfirmForId(null);
    onOpenChange(false);
  }

  async function confirmDelete() {
    reportedMissingFor.current = id;
    const toastId = toast.loading(t("org.department.form.deleting"));
    const res = await removeDepartment.mutateAsync(id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        router,
        fallbackMessage: t("errors.departments.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("errors.departments.deleteHasPoles"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      if (res.code === ErrorCode.RESOURCE_NOT_FOUND) {
        reportedMissingFor.current = id;
        setConfirmForId(null);
        onMissing();
      }
      return;
    }
    reportedMissingFor.current = id;
    toast.success(t("org.department.deleted"), { id: toastId });
    setConfirmForId(null);
    onDeleted();
  }

  const loadError =
    departmentQuery.data?.error === true
      ? getApiErrorMessage(
          departmentQuery.data,
          t("errors.departments.unavailable"),
        )
      : departmentQuery.isError
        ? t("errors.departments.unavailable")
        : null;

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader className="border-b border-border px-4">
            <DrawerTitle>{t("org.department.detail.title")}</DrawerTitle>
            <DrawerDescription>
              {department?.name ?? t("org.department.detail.title")}
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {departmentQuery.isPending ? (
              <p className="text-sm text-muted-foreground">
                {t("org.department.detail.loading")}
              </p>
            ) : null}
            {loadError &&
            departmentQuery.data?.code !== ErrorCode.RESOURCE_NOT_FOUND ? (
              <p className="text-sm text-destructive" role="alert">
                {loadError}
              </p>
            ) : null}
            {department ? (
              <dl className="grid gap-3 text-sm">
                <div>
                  <dt className="text-muted-foreground">Nom</dt>
                  <dd>{department.name}</dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Code</dt>
                  <dd>
                    <Badge variant="secondary">{department.code}</Badge>
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">Chef de direction</dt>
                  <dd>
                    {department.headUserId ? (
                      <UserChip userId={department.headUserId} />
                    ) : (
                      <span className="text-muted-foreground">
                        {t("org.department.detail.headUnset")}
                      </span>
                    )}
                  </dd>
                </div>
              </dl>
            ) : null}
            <section className="space-y-2">
              <h3 className="text-sm font-medium">
                {t("org.department.detail.polesTitle")}
              </h3>
              {polesQuery.isPending ? (
                <p className="text-sm text-muted-foreground">
                  {t("org.department.detail.polesLoading")}
                </p>
              ) : null}
              {polesFailed ? (
                <p className="text-sm text-destructive" role="alert">
                  {t("org.department.detail.polesCheckFailed")}
                </p>
              ) : null}
              {!polesQuery.isPending && !polesFailed && poles.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("org.department.detail.polesEmpty")}
                </p>
              ) : null}
              {poles.length > 0 ? (
                <ul className="divide-y divide-border">
                  {poles.map((pole) => (
                    <li key={pole.id} className="flex flex-col gap-1 py-2">
                      <span className="inline-flex flex-wrap items-center gap-2">
                        <span className="font-medium">{pole.name}</span>
                        <Badge variant="secondary">{pole.code}</Badge>
                      </span>
                      {pole.leadUserId ? (
                        <UserChip userId={pole.leadUserId} />
                      ) : (
                        <span className="text-sm text-muted-foreground">
                          {t("org.department.detail.poleLeadUnset")}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
              <Link
                href={`/organization?tab=poles&departmentId=${departmentId}`}
                className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                onClick={close}
              >
                {t("org.department.detail.polesTabLink")}
              </Link>
            </section>
          </div>
          <DrawerFooter className="flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={close}>
              Fermer
            </Button>
            <Can rolesAny={DEPARTMENT_WRITE_ROLES}>
              <Button
                type="button"
                variant="outline"
                disabled={!department}
                onClick={() => {
                  if (department) onEdit(department);
                }}
              >
                Modifier
              </Button>
              {blocked ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex" tabIndex={0}>
                      <Button type="button" variant="destructive" disabled>
                        Supprimer
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent className="z-[100010]">
                    {polesDeleteBlockedHint(poleCount)}
                  </TooltipContent>
                </Tooltip>
              ) : (
                <Button
                  type="button"
                  variant="destructive"
                  disabled={polesQuery.isPending || removeDepartment.isPending}
                  onClick={() => setConfirmForId(id)}
                >
                  Supprimer
                </Button>
              )}
            </Can>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(next) => {
          if (!next) setConfirmForId(null);
        }}
        title={t("org.department.detail.deleteTitle")}
        description={`La direction ${department?.name ?? "sélectionnée"} sera supprimée.`}
        confirmLabel={t("org.department.detail.deleteConfirm")}
        confirmVariant="destructive"
        pending={removeDepartment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}