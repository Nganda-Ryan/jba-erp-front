"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { DrawerProjectGateTemplateForm } from "@/components/features/settings/gate-templates/DrawerProjectGateTemplateForm";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import {
  useProjectGateTemplateDelete,
  useProjectGateTemplateList,
} from "@/hooks/useProjectGateTemplates";
import { t } from "@/i18n/t";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { projectPhaseLabel, projectTypeLabel } from "@/lib/projects/project-format";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type { ProjectGateTemplateDto } from "@/types/dto/projects/project-gate-templates.dto";
import { PROJECT_TYPES, type ProjectTypeDto } from "@/types/dto/projects/projects.dto";

export function ProjectGateTemplatesClient() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"name" | "createdAt">("name");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [typeFilter, setTypeFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ProjectGateTemplateDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProjectGateTemplateDto | null>(null);

  const listQuery = useProjectGateTemplateList({
    page,
    limit: pageSize,
    order,
    orderBy,
    projectType: PROJECT_TYPES.includes(typeFilter as ProjectTypeDto)
      ? (typeFilter as ProjectTypeDto)
      : undefined,
  });
  const removeTemplate = useProjectGateTemplateDelete();
  const templates = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("admin.gateTemplates.loadError"))
      : listQuery.isError
        ? t("admin.gateTemplates.loadError")
        : null;

  const columns = useMemo<TableColumn<ProjectGateTemplateDto>[]>(
    () => [
      {
        key: "name",
        label: t("admin.gateTemplates.column.name"),
        priority: "high",
        sortable: true,
        sortKey: "name",
      },
      {
        key: "projectType",
        label: t("admin.gateTemplates.column.type"),
        priority: "medium",
        filter: {
          values: PROJECT_TYPES.map((value) => ({
            label: projectTypeLabel(value),
            value,
          })),
        },
        render: (_value, row) => <ProjectTypeBadge type={row.projectType} />,
      },
      {
        key: "gates",
        label: t("admin.gateTemplates.column.gates"),
        priority: "low",
        render: (_value, row) =>
          row.phases.length === 0
            ? t("admin.gateTemplates.noPhases")
            : row.phases
                .map(
                  (phase) =>
                    `${projectPhaseLabel(phase.phase)} : ${phase.gates.map((gate) => gate.name).join(", ")}`,
                )
                .join(" · "),
      },
      {
        key: "actions",
        label: t("admin.gateTemplates.column.actions"),
        priority: "low",
        render: (_value, row) => (
          <CanCatalog permission={CATALOG_PERMISSION.projectGateTemplatesWrite}>
            <div
              className="flex justify-end gap-1"
              onClick={(event) => event.stopPropagation()}
            >
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={t("admin.gateTemplates.edit")}
                onClick={() => setEditing(row)}
              >
                <Pencil size={16} className="text-muted-foreground" aria-hidden />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={t("admin.gateTemplates.delete")}
                onClick={() => setDeleteTarget(row)}
              >
                <Trash2 size={16} className="text-destructive" aria-hidden />
              </Button>
            </div>
          </CanCatalog>
        ),
      },
    ],
    [],
  );

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("admin.gateTemplates.deleting"));
    const res = await removeTemplate.mutateAsync(deleteTarget.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.projectGateTemplates.delete"),
      });
      return;
    }
    toast.success(t("admin.gateTemplates.deleted"), { id: toastId });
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
        data={templates?.items ?? []}
        keyField="id"
        isLoading={listQuery.isPending}
        showSearch={false}
        headerActions={
          <CanCatalog permission={CATALOG_PERMISSION.projectGateTemplatesWrite}>
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus size={16} aria-hidden />
              {t("admin.gateTemplates.new")}
            </Button>
          </CanCatalog>
        }
        pagination={{
          totalItems: templates?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          order,
          orderBy,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
          onFilterChange: (next) => {
            setTypeFilter(next.projectType ?? "");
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
        <DrawerProjectGateTemplateForm
          key="create"
          open
          onOpenChange={setCreateOpen}
        />
      ) : null}
      {editing ? (
        <DrawerProjectGateTemplateForm
          key={editing.id}
          open
          template={editing}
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
        title={t("admin.gateTemplates.deleteTitle")}
        description={t("admin.gateTemplates.deleteDescription", undefined, {
          name: deleteTarget?.name ?? "",
        })}
        confirmLabel={t("admin.gateTemplates.deleteConfirm")}
        confirmVariant="destructive"
        pending={removeTemplate.isPending}
        onConfirm={() => void confirmDelete()}
      />
    </>
  );
}
