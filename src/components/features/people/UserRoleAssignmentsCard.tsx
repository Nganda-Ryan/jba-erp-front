"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Plus, Trash2, UserRoundCheck } from "lucide-react";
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
import { isDelegatableLeadRoleAssignment } from "@/lib/people/lead-delegation";
import { roleLabel } from "@/lib/rbac/roles";
import { ROLE } from "@/lib/rbac/roles";
import { cn } from "@/lib/utils";
import type { RoleAssignmentDto } from "@/types/dto/roles/role-assignments.dto";

const ROLE_CATALOG_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;
const ACCESS_ADMIN_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN] as const;
const EMPTY_ROLE_ASSIGNMENT_ROWS: RoleAssignmentDto[] = [];

function scopeLabel(row: RoleAssignmentDto) {
  if (row.scopeType === "GLOBAL") return "Global";
  if (!row.scopeId) return row.scopeType;
  return `${row.scopeType} · ${row.scopeId.slice(0, 8)}…`;
}

export function UserRoleAssignmentsCard({
  userId,
  allowedActions,
  className,
  onDesignateInterim,
}: {
  userId: string;
  allowedActions: string[];
  className?: string;
  onDesignateInterim?: (roleAssignmentId: string | undefined) => void;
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

  const rows = useMemo(() => {
    if (listQuery.data?.error) return EMPTY_ROLE_ASSIGNMENT_ROWS;
    return listQuery.data?.data ?? EMPTY_ROLE_ASSIGNMENT_ROWS;
  }, [listQuery.data?.data, listQuery.data?.error]);
  const canAssign = canPerform(USER_SHEET_ACTION.rolesAssign, allowedActions);
  const canDesignateInterim = canPerform(
    USER_SHEET_ACTION.delegationCreate,
    allowedActions,
  );
  const defaultDelegatableRowId = useMemo(() => {
    for (const row of rows) {
      const roleCode = roleCodeById.get(row.roleId) ?? "";
      if (isDelegatableLeadRoleAssignment(roleCode, row.isDelegate)) {
        return row.id;
      }
    }
    return null;
  }, [roleCodeById, rows]);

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
                href={`/admin/access?tab=roles&roleId=${encodeURIComponent(row.roleId)}`}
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
        render: (_v, row) => {
          const roleCode = roleCodeById.get(row.roleId) ?? "";
          const showDesignate =
            canDesignateInterim &&
            Boolean(onDesignateInterim) &&
            isDelegatableLeadRoleAssignment(roleCode, row.isDelegate);
          if (!showDesignate && !canAssign) return null;
          return (
            <div className="flex justify-end gap-0.5">
              {showDesignate ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground"
                  aria-label={t("people.profile.action.designateInterim")}
                  onClick={() => onDesignateInterim?.(row.id)}
                >
                  <UserRoundCheck size={16} aria-hidden />
                </Button>
              ) : null}
              {canAssign ? (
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
              ) : null}
            </div>
          );
        },
      },
    ],
    [canAssign, canDesignateInterim, onDesignateInterim, roleCodeById],
  );

  const addRoleAction = canAssign ? (
    <Button type="button" size="sm" onClick={() => setFormOpen(true)}>
      <Plus size={16} aria-hidden />
      {t("people.roleAssignments.add")}
    </Button>
  ) : null;

  return (
    <section className={cn("space-y-2", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">
            {t("people.roleAssignments.title")}
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {t("people.roleAssignments.hint")}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {canDesignateInterim && onDesignateInterim ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onDesignateInterim(defaultDelegatableRowId ?? undefined)}
            >
              {t("people.interim.designate")}
            </Button>
          ) : null}
          {addRoleAction}
        </div>
      </div>
      {listQuery.data?.error ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(listQuery.data, t("errors.users.profile"))}
        </p>
      ) : (
        <ResponsiveTable columns={columns} data={rows} keyField="id" showSearch={false} />
      )}

      <div className="mt-3 flex flex-wrap gap-3 text-xs">
        <Can rolesAny={ROLE_CATALOG_ROLES}>
          <Link
            href="/admin/access?tab=roles"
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