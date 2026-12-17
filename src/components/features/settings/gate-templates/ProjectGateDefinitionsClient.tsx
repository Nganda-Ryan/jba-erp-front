"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { DrawerProjectGateDefinitionForm } from "@/components/features/settings/gate-templates/DrawerProjectGateDefinitionForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useProjectGateDefinitionDelete,
  useProjectGateDefinitionList,
} from "@/hooks/useProjectGateDefinitions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type { ProjectGateDefinitionDto } from "@/types/dto/projects/project-gate-definitions.dto";

export function ProjectGateDefinitionsClient() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"name" | "createdAt">("name");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectGateDefinitionDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectGateDefinitionDto | null>(null);

  const listQuery = useProjectGateDefinitionList({
    page,
    limit: pageSize,
    order,
    orderBy,
  });
  const removeDefinition = useProjectGateDefinitionDelete();
  const definitions = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("admin.gateDefinitions.loadError"))
      : listQuery.isError
        ? t("admin.gateDefinitions.loadError")
        : null;

  const columns = useMemo<TableColumn<ProjectGateDefinitionDto>[]>(
    () => [
      {
        key: "name",
        label: t("admin.gateDefinitions.column.name"),
        priority: "high",
        sortable: true,
        sortKey: "name",
      },
      {
        key: "description",
        label: t("admin.gateDefinitions.column.description"),
        priority: "medium",
        render: (_value, row) => row.description ?? t("admin.gateDefinitions.descriptionUnset"),
      },
      {
        key: "systemCode",
        label: t("admin.gateDefinitions.column.kind"),
        priority: "low",
        render: (_value, row) => (
          <Badge variant={row.systemCode ? "secondary" : "outline"}>
            {row.systemCode
              ? t("admin.gateDefinitions.system")
              : t("admin.gateDefinitions.custom")}
          </Badge>
        ),
      },
      {
        key: "actions",
        label: t("admin.gateDefinitions.column.actions"),
        priority: "low",
        render: (_value, row) => (
          <CanCatalog permission={CATALOG_PERMISSION.projectGateTemplatesWrite}>
            <div className="flex justify-end gap-1" onClick={(event) => event.stopPropagation()}>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={t("admin.gateDefinitions.edit")}
                onClick={() => setEditing(row)}
              >
                <Pencil size={16} className="text-muted-foreground" aria-hidden />
              </Button>
              {row.systemCode ? null : (
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label={t("admin.gateDefinitions.delete")}
                  onClick={() => setDeleteTarget(row)}
                >
                  <Trash2 size={16} className="text-destructive" aria-hidden />
                </Button>
              )}
            </div>
          </CanCatalog>
        ),
      },
    ],
    [],
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("admin.gateDefinitions.deleting"));
    const res = await removeDefinition.mutateAsync(deleteTarget.id);
    if (res.error) {
      if (res.code === ErrorCode.RESOURCE_IN_USE) {
        toast.error(t("errors.projectGateDefinitions.inUse"), { id: toastId });
      } else {
        applyApiMutationError({
          res,
          toastId,
          fallbackMessage: t("errors.projectGateDefinitions.delete"),
        });
      }
      return;
    }
    toast.success(t("admin.gateDefinitions.deleted"), { id: toastId });
    setDeleteTarget(null);
  }

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={definitions?.items ?? []}
        keyField="id"
        isLoading={listQuery.isPending}
        showSearch={false}
        headerActions={
          <CanCatalog permission={CATALOG_PERMISSION.projectGateTemplatesWrite}>
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus size={16} aria-hidden />
              {t("admin.gateDefinitions.new")}
            </Button>
          </CanCatalog>
        }
        pagination={{
          totalItems: definitions?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          order,
          orderBy,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
          onSortChange: (nextOrderBy, nextOrder) => {
            if (nextOrderBy === "name" || nextOrderBy === "createdAt") {
              setOrderBy(nextOrderBy);
              setOrder(nextOrder);
              setPage(1);
            }
          },
        }}
      />
      {createOpen ? (
        <DrawerProjectGateDefinitionForm key="create" open onOpenChange={setCreateOpen} />
      ) : null}
      {editing ? (
        <DrawerProjectGateDefinitionForm
          key={editing.id}
          open
          definition={editing}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("admin.gateDefinitions.deleteTitle")}
        description={t("admin.gateDefinitions.deleteDescription", undefined, {
          name: deleteTarget?.name ?? "",
        })}
        confirmLabel={t("admin.gateDefinitions.deleteConfirm")}
        confirmVariant="destructive"
        pending={removeDefinition.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
