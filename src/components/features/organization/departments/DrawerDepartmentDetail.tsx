"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Hash, Info, Layers, User, UserRound } from "lucide-react";
import { toast } from "sonner";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import { CanCatalog } from "@/components/auth/CanCatalog";
import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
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
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type {
  DepartmentDetailDto,
  DepartmentDto,
} from "@/types/dto/organization/departments.dto";

function polesDeleteBlockedHint(count: number): string {
  if (count <= 1) return t("org.poles.hint.one");
  return t("org.poles.hint.many", undefined, { count });
}

export function DrawerDepartmentDetail({
  open,
  departmentId,
  initialDepartment = null,
  onOpenChange,
  onEdit,
  onDeleted,
  onMissing,
}: {
  open: boolean;
  departmentId: string | null;
  /** Data already loaded by the caller (e.g. org tree) to avoid a second fetch. */
  initialDepartment?: DepartmentDetailDto | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (department: DepartmentDto) => void;
  onDeleted: () => void;
  onMissing: () => void;
}) {
  const router = useRouter();
  const id = departmentId ?? "";
  const prefetched =
    initialDepartment && initialDepartment.id === id ? initialDepartment : null;
  const departmentQuery = useDepartment(id, open && !prefetched);
  const removeDepartment = useDepartmentDelete();
  const [confirmForId, setConfirmForId] = useState<string | null>(null);
  const reportedMissingFor = useRef<string | null>(null);

  const isPending = !prefetched && departmentQuery.isPending;
  const department =
    prefetched ??
    (departmentQuery.data?.error || !departmentQuery.data?.data
      ? null
      : departmentQuery.data.data);

  const poles = department?.poles ?? [];
  const poleCount = poles.length;
  const blocked = !isPending && Boolean(department) && poleCount > 0;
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

  const loadError = prefetched
    ? null
    : departmentQuery.data?.error === true
      ? getApiErrorMessage(
          departmentQuery.data,
          t("errors.departments.unavailable"),
        )
      : departmentQuery.isError
        ? t("errors.departments.unavailable")
        : null;

  const deleteTargetName =
    department?.name?.trim() || t("org.department.detail.selectedFallback");

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-md">
          <DrawerHeader className="gap-0 border-b border-border px-4 py-2.5">
            <DrawerTitle className="truncate">
              {department?.name ?? t("org.department.detail.title")}
            </DrawerTitle>
            <DrawerDescription className="sr-only">
              {t("org.department.detail.title")}
            </DrawerDescription>
          </DrawerHeader>
          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {isPending ? (
              <p className="text-sm text-muted-foreground" role="status">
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
              <DetailCard title={t("org.department.detail.infoTitle")} icon={Info}>
                <DetailFieldRow
                  icon={UserRound}
                  label={t("org.department.detail.field.name")}
                  value={department.name}
                />
                <DetailFieldRow
                  icon={Hash}
                  label={t("org.department.detail.field.code")}
                  value={<Badge variant="secondary">{department.code}</Badge>}
                />
                <DetailFieldRow
                  icon={User}
                  label={t("org.department.detail.field.head")}
                  value={
                    department.head ? (
                      <UserChip user={{ fullName: department.head.fullName }} />
                    ) : (
                      <span className="text-sm text-muted-foreground">
                        {t("org.department.detail.headUnset")}
                      </span>
                    )
                  }
                />
              </DetailCard>
            ) : null}
            <DetailCard
              title={t("org.department.detail.polesTitle")}
              icon={Layers}
              contentLayout="list"
            >
              {department && poles.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t("org.department.detail.polesEmpty")}
                </p>
              ) : null}
              {poles.length > 0 ? (
                <ul className="divide-y divide-border">
                  {poles.map((pole) => (
                    <li key={pole.id} className="flex flex-col gap-1 py-2">
                      <Link
                        href={`/poles/${pole.id}`}
                        className="inline-flex flex-wrap items-center gap-2 font-medium hover:underline"
                        onClick={close}
                      >
                        {pole.name}
                        <Badge variant="secondary">{pole.code}</Badge>
                      </Link>
                      <span className="text-sm text-muted-foreground">
                        {pole.leadUserId
                          ? t("org.department.detail.poleLeadAssigned")
                          : t("org.department.detail.poleLeadUnset")}
                      </span>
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
            </DetailCard>
          </div>
          <DrawerFooter className="flex-row justify-end gap-2">
            <Button type="button" variant="outline" onClick={close}>
              {t("org.department.detail.close")}
            </Button>
            <CanCatalog permission={CATALOG_PERMISSION.departmentsWrite}>
              <Button
                type="button"
                variant="outline"
                disabled={!department}
                onClick={() => {
                  if (department) onEdit(department);
                }}
              >
                {t("org.department.detail.edit")}
              </Button>
              {blocked ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <span className="inline-flex" tabIndex={0}>
                      <Button type="button" variant="destructive" disabled>
                        {t("org.department.detail.delete")}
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
                  disabled={isPending || removeDepartment.isPending}
                  onClick={() => setConfirmForId(id)}
                >
                  {t("org.department.detail.delete")}
                </Button>
              )}
            </CanCatalog>
          </DrawerFooter>
        </DrawerContent>
      </Drawer>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={(next) => {
          if (!next) setConfirmForId(null);
        }}
        title={t("org.department.detail.deleteTitle")}
        description={t("org.department.detail.deleteDescription", undefined, {
          name: deleteTargetName,
        })}
        confirmLabel={t("org.department.detail.deleteConfirm")}
        confirmVariant="destructive"
        pending={removeDepartment.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}