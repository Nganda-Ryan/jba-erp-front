"use client";

import { useState } from "react";
import { LayoutDashboard, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerProjectForm } from "@/components/features/projects/DrawerProjectForm";
import { ProjectPhaseBadge } from "@/components/features/projects/ProjectPhaseBadge";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCan } from "@/hooks/useCan";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { useProjectDelete, useProjectList } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  formatProjectDays,
  projectHealthBadgeVariant,
  projectHealthLabel,
  projectTypeLabel,
} from "@/lib/projects/project-format";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import {
  PROJECT_HEALTH_STATUSES,
  PROJECT_TYPES,
  type ProjectDto,
  type ProjectHealthStatusDto,
  type ProjectTypeDto,
} from "@/types/dto/projects/projects.dto";

export default function ProjectsPage() {
  const router = useRouter();
  const permissionsLoaded = usePermissionsLoaded();
  const canReadProjects = useCan(CATALOG_PERMISSION.projectsRead);
  const canBrowseProjects = useCan(CATALOG_PERMISSION.projectsBrowse);
  const canViewPortfolio = canReadProjects || canBrowseProjects;
  const canWrite = useCan(CATALOG_PERMISSION.projectsWrite);
  const remove = useProjectDelete();
  const [createOpen, setCreateOpen] = useState(false);
  const [editProject, setEditProject] = useState<ProjectDto | null>(null);
  const [deleteProject, setDeleteProject] = useState<ProjectDto | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"createdAt" | "name">("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");
  const [typeFilter, setTypeFilter] = useState("");
  const [healthFilter, setHealthFilter] = useState("");
  const [search, setSearch] = useState("");

  const listQuery = useProjectList(
    {
      page,
      limit: pageSize,
      order,
      orderBy,
      q: search.trim() || undefined,
      type: PROJECT_TYPES.includes(typeFilter as ProjectTypeDto)
        ? (typeFilter as ProjectTypeDto)
        : undefined,
      healthStatus: PROJECT_HEALTH_STATUSES.includes(healthFilter as ProjectHealthStatusDto)
        ? (healthFilter as ProjectHealthStatusDto)
        : undefined,
    },
    permissionsLoaded,
  );

  const projects = listQuery.data?.error ? null : listQuery.data?.data;
  const denied = listQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN || listQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const listError =
    listQuery.data?.error === true && !denied
      ? getApiErrorMessage(listQuery.data, t("projects.list.loadError"))
      : listQuery.isError
        ? t("projects.list.loadError")
        : null;

  const columns: TableColumn<ProjectDto>[] = [
    {
      key: "name",
      label: t("projects.list.column.name"),
      priority: "high",
      sortable: true,
      sortKey: "name",
    },
    {
      key: "pmName",
      label: t("projects.list.column.manager"),
      priority: "medium",
      render: (_value, row) => row.pmName ?? t("projects.list.managerUnset"),
    },
    {
      key: "type",
      label: t("projects.list.column.type"),
      priority: "medium",
      filter: {
        values: PROJECT_TYPES.map((value) => ({
          label: projectTypeLabel(value),
          value,
        })),
      },
      render: (_value, row) => <ProjectTypeBadge type={row.type} />,
    },
    {
      key: "healthStatus",
      label: t("projects.list.column.health"),
      priority: "high",
      filter: {
        values: PROJECT_HEALTH_STATUSES.map((value) => ({
          label: projectHealthLabel(value),
          value,
        })),
      },
      render: (_value, row) => (
        <Badge variant={projectHealthBadgeVariant(row.healthStatus)}>
          {projectHealthLabel(row.healthStatus)}
        </Badge>
      ),
    },
    {
      key: "consumedDays",
      label: t("projects.list.column.days"),
      priority: "medium",
      render: (_value, row) => formatProjectDays(row.consumedDays, row.soldDays),
    },
    {
      key: "phase",
      label: t("projects.list.column.phase"),
      priority: "low",
      render: (_value, row) => <ProjectPhaseBadge phase={row.phase} />,
    },
    {
      key: "actions",
      label: t("projects.list.actions"),
      priority: "low",
      render: (_value, row) => (
        <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground"
                aria-label={t("projects.list.actions")}
              >
                <MoreHorizontal size={16} aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => router.push(`/projects/${row.id}`)}>
                <LayoutDashboard className="text-muted-foreground" aria-hidden />
                {t("projects.list.board")}
              </DropdownMenuItem>
              {canWrite ? (
                <DropdownMenuItem onSelect={() => setEditProject(row)}>
                  <Pencil className="text-muted-foreground" aria-hidden />
                  {t("projects.edit")}
                </DropdownMenuItem>
              ) : null}
              {canWrite ? (
                <DropdownMenuItem variant="destructive" onSelect={() => setDeleteProject(row)}>
                  <Trash2 className="text-destructive" aria-hidden />
                  {t("projects.delete")}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("projects.page.title")}
        pageDescription={t("projects.page.description")}
      />

      <Guard
        loaded={permissionsLoaded && !listQuery.isPending}
        allowed={canViewPortfolio || !denied}
        loading={
          <ResponsiveTable
            columns={columns}
            data={[]}
            keyField="id"
            isLoading
            searchPlaceholder={t("projects.list.searchPlaceholder")}
            headerActions={
              canWrite ? (
                <Button type="button" disabled>
                  <Plus size={16} aria-hidden />
                  {t("projects.list.new")}
                </Button>
              ) : null
            }
          />
        }
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {listError ? (
          <p className="mb-2 text-sm text-destructive" role="alert">
            {listError}
          </p>
        ) : null}
        <ResponsiveTable
          columns={columns}
          data={projects?.items ?? []}
          keyField="id"
          isLoading={listQuery.isPlaceholderData}
          searchPlaceholder={t("projects.list.searchPlaceholder")}
          onRowClick={(row) => router.push(`/projects/${row.id}`)}
          headerActions={
            canWrite ? (
              <Button type="button" onClick={() => setCreateOpen(true)}>
                <Plus size={16} aria-hidden />
                {t("projects.list.new")}
              </Button>
            ) : null
          }
          pagination={{
            totalItems: projects?.meta.total ?? 0,
            currentPage: page,
            pageSize,
            order,
            orderBy,
            onPageChange: setPage,
            onPageSizeChange: (size) => {
              setPageSize(size);
              setPage(1);
            },
            onSearchChange: (term) => {
              setSearch(term);
              setPage(1);
            },
            onFilterChange: (next) => {
              setTypeFilter(next.type ?? "");
              setHealthFilter(next.healthStatus ?? "");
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
        {canWrite && createOpen ? (
          <DrawerProjectForm open onOpenChange={setCreateOpen} />
        ) : null}
        {editProject ? (
          <DrawerProjectForm
            key={editProject.id}
            open
            project={editProject}
            onOpenChange={(open) => {
              if (!open) setEditProject(null);
            }}
          />
        ) : null}
        <ConfirmDialog
          open={deleteProject != null}
          onOpenChange={(open) => {
            if (!open) setDeleteProject(null);
          }}
          title={t("projects.deleteTitle")}
          description={t("projects.deleteDescription")}
          confirmLabel={t("projects.deleteConfirm")}
          confirmVariant="destructive"
          pending={remove.isPending}
          onConfirm={async () => {
            if (!deleteProject) return;
            const toastId = toast.loading(t("projects.deleting"));
            const res = await remove.mutateAsync(deleteProject.id);
            if (res.error) {
              applyApiMutationError({
                res,
                toastId,
                fallbackMessage: t("errors.projects.delete"),
              });
              return;
            }
            toast.success(t("projects.deleted"), { id: toastId });
            setDeleteProject(null);
          }}
        />
      </Guard>
    </div>
  );
}
