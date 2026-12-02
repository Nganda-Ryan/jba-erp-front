"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Can } from "@/components/auth/Can";
import { DrawerRoleAssignmentForm } from "@/components/features/people/DrawerRoleAssignmentForm";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import {
  useRoleAssignmentDelete,
  useUserRoleAssignments,
} from "@/hooks/useRoleAssignments";
import { useRoleList } from "@/hooks/useRoles";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canPerform } from "@/lib/rbac/allowed-actions";
import { USER_SHEET_ACTION } from "@/lib/people/user-actions";
import { roleLabel } from "@/lib/rbac/roles";
import { ROLE } from "@/lib/rbac/roles";
import type { RoleAssignmentDto } from "@/types/dto/roles/role-assignments.dto";

const ROLE_CATALOG_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;
const ACCESS_ADMIN_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN] as const;

function scopeLabel(row: RoleAssignmentDto) {
  if (row.scopeType === "GLOBAL") return "Global";
  if (!row.scopeId) return row.scopeType;
  return `${row.scopeType} · ${row.scopeId.slice(0, 8)}…`;
}

export function UserRoleAssignmentsCard({
  userId,
  allowedActions,
}: {
  userId: string;
  allowedActions: string[];
}) {
  const listQuery = useUserRoleAssignments(userId, { active: true });
  const rolesQuery = useRoleList();
  const removeMutation = useRoleAssignmentDelete(userId);
  const [formOpen, setFormOpen] = useState(false);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const roleCodeById = useMemo(() => {
    const map = new Map<string, string>();
    for (const role of rolesQuery.data?.data ?? []) {
      map.set(role.id, role.code);
    }
    return map;
  }, [rolesQuery.data?.data]);

  const rows = listQuery.data?.error ? [] : listQuery.data?.data ?? [];
  const canAssign = canPerform(USER_SHEET_ACTION.rolesAssign, allowedActions);

  const columns = useMemo<TableColumn<RoleAssignmentDto>[]>(
    () => [
      {
        key: "role",
        label: t("people.roleAssignments.column.role"),
        priority: "high",
        render: (_v, row) => {
          const label = roleLabel(roleCodeById.get(row.roleId) ?? row.roleId);
          return (
            <Can rolesAny={ROLE_CATALOG_ROLES} fallback={<span>{label}</span>}>
              <Link
                href={`/admin/roles?roleId=${encodeURIComponent(row.roleId)}`}
                className="text-primary underline-offset-2 hover:underline"
                title={t("people.roleAssignments.viewRole")}
              >
                {label}
              </Link>
            </Can>
          );
        },
      },
      {
        key: "scope",
        label: t("people.roleAssignments.column.scope"),
        priority: "medium",
        render: (_v, row) => scopeLabel(row),
      },
      {
        key: "validTo",
        label: t("people.roleAssignments.column.end"),
        priority: "low",
        render: (value) => (value ? String(value).slice(0, 10) : "-"),
      },
      {
        key: "actions",
        label: "",
        priority: "high",
        render: (_v, row) =>
          canAssign ? (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("people.roleAssignments.removeAria")}
              className="text-destructive"
              onClick={() => setConfirmId(row.id)}
            >
              <Trash2 size={16} aria-hidden />
            </Button>
          ) : null,
      },
    ],
    [canAssign, roleCodeById],
  );

  return (
    <section className="rounded-xl border border-border bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold">{t("people.roleAssignments.title")}</h2>
          <p className="text-xs text-muted-foreground">{t("people.roleAssignments.hint")}</p>
        </div>
        {canAssign ? (
          <Button type="button" size="sm" onClick={() => setFormOpen(true)}>
            <Plus size={16} aria-hidden />
            {t("people.roleAssignments.add")}
          </Button>
        ) : null}
      </div>
      {listQuery.data?.error ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(listQuery.data, t("errors.users.profile"))}
        </p>
      ) : (
        <ResponsiveTable columns={columns} data={rows} keyField="id" />
      )}

      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        <Can rolesAny={ROLE_CATALOG_ROLES}>
          <Link
            href="/admin/roles"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <ExternalLink size={12} aria-hidden />
            {t("people.roleAssignments.adminRoles")}
          </Link>
        </Can>
        <Can rolesAny={ACCESS_ADMIN_ROLES}>
          <Link
            href="/admin/access?tab=abac"
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <ExternalLink size={12} aria-hidden />
            {t("people.roleAssignments.adminAbac")}
          </Link>
        </Can>
      </div>

      <DrawerRoleAssignmentForm
        open={formOpen}
        userId={userId}
        onOpenChange={setFormOpen}
        onSaved={() => setFormOpen(false)}
      />

      <ConfirmDialog
        open={confirmId !== null}
        onOpenChange={(open) => !open && setConfirmId(null)}
        title={t("people.roleAssignments.removeTitle")}
        description={t("people.roleAssignments.removeDescription")}
        confirmLabel={t("people.roleAssignments.removeConfirm")}
        confirmVariant="destructive"
        pending={removeMutation.isPending}
        onConfirm={() => {
          if (!confirmId) return;
          void removeMutation.mutateAsync(confirmId).then((res) => {
            if (res.error) {
              toast.error(getApiErrorMessage(res, t("errors.users.profile")));
              return;
            }
            toast.success(t("people.roleAssignments.removed"));
            setConfirmId(null);
          });
        }}
      />
    </section>
  );
}