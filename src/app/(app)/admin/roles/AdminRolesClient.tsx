"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { DrawerRoleDetail } from "@/components/features/admin/roles/DrawerRoleDetail";
import { DrawerRoleForm } from "@/components/features/admin/roles/DrawerRoleForm";
import { RoleTypeBadge } from "@/components/features/admin/roles/RoleTypeBadge";
import { Can } from "@/components/auth/Can";
import ContentLayout from "@/components/cards/ContentLayout";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { useRoleList } from "@/hooks/useRoles";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ROLE } from "@/lib/rbac/roles";
import type { RoleListItemDto } from "@/types/dto/roles/roles.dto";

const ROLE_WRITE_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;

export function AdminRolesClient() {
  const listQuery = useRoleList();
  const roles = listQuery.data?.error ? null : listQuery.data?.data;

  const [detailId, setDetailId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formRole, setFormRole] = useState<RoleListItemDto | null>(null);

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("admin.roles.errors.list"))
      : listQuery.isError
        ? t("admin.roles.errors.list")
        : null;

  const columns = useMemo<TableColumn<RoleListItemDto>[]>(
    () => [
      {
        key: "code",
        label: t("admin.roles.list.code"),
        priority: "high",
      },
      {
        key: "name",
        label: t("admin.roles.list.name"),
        priority: "high",
      },
      {
        key: "isSystem",
        label: t("admin.roles.list.type"),
        priority: "medium",
        render: (_value, row) => <RoleTypeBadge isSystem={row.isSystem} />,
      },
      {
        key: "permissions",
        label: t("admin.roles.list.permissionCount"),
        priority: "medium",
        render: (_value, row) => String(row.permissions.length),
      },
      {
        key: "assignmentCount",
        label: t("admin.roles.list.assignmentCount"),
        priority: "medium",
        render: (value) =>
          typeof value === "number" ? String(value) : "-",
      },
    ],
    [],
  );

  function openCreate() {
    setFormRole(null);
    setFormOpen(true);
  }

  function openEdit(roleId: string) {
    const fromList = roles?.find((role) => role.id === roleId) ?? null;
    setDetailId(null);
    setFormRole(fromList);
    setFormOpen(true);
  }

  function handleRowClick(row: RoleListItemDto) {
    setDetailId(row.id);
  }

  return (
    <ContentLayout
      title={t("admin.roles.page.title")}
      description={
        listError
          ? listError
          : roles
            ? t("admin.roles.page.count", undefined, {
                count: String(roles.length),
              })
            : t("admin.roles.page.description")
      }
      actions={
        <Can rolesAny={ROLE_WRITE_ROLES}>
          <Button type="button" onClick={openCreate}>
            <Plus size={16} aria-hidden />
            {t("admin.roles.page.new")}
          </Button>
        </Can>
      }
    >
      <ResponsiveTable
        columns={columns}
        data={roles ?? []}
        keyField="id"
        isLoading={listQuery.isPending}
        searchPlaceholder={t("admin.roles.list.searchPlaceholder")}
        searchKey={["code", "name"]}
        onRowClick={handleRowClick}
        filters={[
          {
            key: "isSystem",
            label: t("admin.roles.list.typeFilter"),
            values: [
              { label: t("admin.roles.type.system"), value: "true" },
              { label: t("admin.roles.type.custom"), value: "false" },
            ],
          },
        ]}
      />

      <DrawerRoleDetail
        open={detailId != null}
        roleId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        onEdit={openEdit}
        onDeleted={() => setDetailId(null)}
        onMissing={() => {
          toast.error(t("admin.roles.errors.missing"));
          setDetailId(null);
        }}
      />

      <DrawerRoleForm
        open={formOpen}
        role={formRole}
        onOpenChange={setFormOpen}
        onSaved={() => {
          setFormRole(null);
        }}
      />
    </ContentLayout>
  );
}