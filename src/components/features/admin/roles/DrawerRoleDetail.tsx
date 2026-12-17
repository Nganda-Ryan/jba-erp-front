"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { PermissionChecklist } from "@/components/features/admin/roles/PermissionChecklist";
import { RoleTypeBadge } from "@/components/features/admin/roles/RoleTypeBadge";
import { Can } from "@/components/auth/Can";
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
import { useHasPermission } from "@/hooks/useMyPermissions";
import { usePermissionCatalog } from "@/hooks/usePermissionCatalog";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { useRole, useRoleDelete } from "@/hooks/useRoles";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { ROLE } from "@/lib/rbac/roles";

const ROLE_WRITE_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;

export function DrawerRoleDetail({
  open,
  roleId,
  onOpenChange,
  onEdit,
  onDeleted,
  onMissing,
}: {
  open: boolean;
  roleId: string | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (roleId: string) => void;
  onDeleted: () => void;
  onMissing: () => void;
}) {
  const router = useRouter();
  const id = roleId ?? "";
  const roleQuery = useRole(id);
  const canReadCatalog = useHasPermission(CATALOG_PERMISSION.rolesRead);
  const catalogQuery = usePermissionCatalog(open && canReadCatalog);
  const removeRole = useRoleDelete();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const reportedMissingFor = useRef<string | null>(null);

  const role =
    roleQuery.data?.error || !roleQuery.data?.data
      ? null
      : roleQuery.data.data;
  const catalog = catalogQuery.data?.error ? null : catalogQuery.data?.data;

  useEffect(() => {
    reportedMissingFor.current = null;
  }, [id]);

  useEffect(() => {
    if (!open || !id) return;
    const res = roleQuery.data;
    if (!res?.error || res.code !== ErrorCode.RESOURCE_NOT_FOUND) return;
    if (reportedMissingFor.current === id) return;
    reportedMissingFor.current = id;
    onMissing();
  }, [open, id, roleQuery.data, onMissing]);

  async function handleDelete() {
    if (!role) return;
    const toastId = toast.loading(t("admin.roles.detail.deleting"));
    const res = await removeRole.mutateAsync(role.id);
    if (res.error) {
      if (res.code === ErrorCode.RESOURCE_IN_USE) {
        const details = res.details as { assignmentCount?: number } | undefined;
        const count = details?.assignmentCount;
        toast.error(
          count != null
            ? t("errors.roles.deleteInUse", undefined, {
                count: String(count),
              })
            : t("errors.roles.deleteInUseGeneric"),
          { id: toastId },
        );
        return;
      }
      applyApiMutationError({
        res,
        toastId,
        router,
        fallbackMessage: t("admin.roles.errors.delete"),
      });
      return;
    }
    toast.success(t("admin.roles.detail.deleted"), { id: toastId });
    setConfirmOpen(false);
    onOpenChange(false);
    onDeleted();
  }

  const listError =
    roleQuery.data?.error === true
      ? getApiErrorMessage(roleQuery.data, t("admin.roles.errors.load"))
      : roleQuery.isError
        ? t("admin.roles.errors.load")
        : null;

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-[640px]">
          <DrawerHeader>
            <DrawerTitle>
              {role ? role.name : t("admin.roles.detail.title")}
            </DrawerTitle>
            <DrawerDescription>
              {role
                ? role.code
                : listError ?? t("admin.roles.detail.loading")}
            </DrawerDescription>
          </DrawerHeader>

          {role ? (
            <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pb-2">
              {role.isSystem ? (
                <div className="rounded-md border border-sky-200 bg-sky-50 p-3 text-sm text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-100">
                  {t("admin.roles.detail.systemBanner")}
                </div>
              ) : null}

              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
                <dt className="text-muted-foreground">{t("admin.roles.detail.type")}</dt>
                <dd>
                  <RoleTypeBadge isSystem={role.isSystem} />
                </dd>
                {role.description ? (
                  <>
                    <dt className="text-muted-foreground">
                      {t("admin.roles.detail.description")}
                    </dt>
                    <dd>{role.description}</dd>
                  </>
                ) : null}
                <dt className="text-muted-foreground">
                  {t("admin.roles.detail.assignmentCount")}
                </dt>
                <dd>
                  {role.assignmentCount != null
                    ? String(role.assignmentCount)
                    : "-"}
                </dd>
              </dl>

              <div>
                <h3 className="mb-2 text-sm font-medium">
                  {t("admin.roles.detail.permissions")}
                </h3>
                {catalog ? (
                  <PermissionChecklist
                    items={catalog.items}
                    domains={catalog.domains}
                    modules={catalog.modules}
                    value={role.permissions}
                    roleCode={role.code}
                    readOnly
                    layout="assign"
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">
                    {!canReadCatalog
                      ? t("admin.roles.permissions.forbidden")
                      : catalogQuery.isPending
                        ? t("admin.roles.permissions.loading")
                        : t("admin.roles.permissions.loadError")}
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {role && !role.isSystem ? (
            <DrawerFooter>
              <Can rolesAny={ROLE_WRITE_ROLES}>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onEdit(role.id)}
                >
                  {t("admin.roles.detail.edit")}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => setConfirmOpen(true)}
                  disabled={removeRole.isPending}
                >
                  {t("admin.roles.detail.delete")}
                </Button>
              </Can>
            </DrawerFooter>
          ) : null}
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title={t("admin.roles.detail.deleteTitle")}
        description={t("admin.roles.detail.deleteDescription")}
        confirmLabel={t("admin.roles.detail.deleteConfirm")}
        confirmVariant="destructive"
        onConfirm={handleDelete}
      />
    </>
  );
}