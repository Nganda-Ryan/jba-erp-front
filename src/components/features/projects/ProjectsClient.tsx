"use client";

import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { useRouter } from "next/navigation";

import { DrawerProjectForm } from "@/components/features/projects/DrawerProjectForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ProjectPhaseAdvanceDialog } from "@/components/features/projects/ProjectPhaseAdvanceDialog";
import { ProjectPhaseBadge } from "@/components/features/projects/ProjectPhaseBadge";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useHasPermission } from "@/hooks/useMyPermissions";
import { useProjectList } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  formatProjectDays,
  projectHealthBadgeVariant,
  projectHealthLabel,
  projectNextPhase,
  projectTypeLabel,
} from "@/lib/projects/project-format";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import {
  PROJECT_HEALTH_STATUSES,
  PROJECT_TYPES,
  type ProjectDto,
  type ProjectHealthStatusDto,
  type ProjectTypeDto,
} from "@/types/dto/projects/projects.dto";

type ProjectsClientProps = {
  permissionsSnapshot: EffectivePermissionLike[];
};

export function ProjectsClient({ permissionsSnapshot }: ProjectsClientProps) {
  const router = useRouter();
  const canWrite = useHasPermission("projects:write", permissionsSnapshot);
  const [createOpen, setCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"createdAt" | "name">("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");
  const [typeFilter, setTypeFilter] = useState("");
  const [healthFilter, setHealthFilter] = useState("");
  const [phaseProject, setPhaseProject] = useState<ProjectDto | null>(null);

  const listQuery = useProjectList({
    page,
    limit: pageSize,
    order,
    orderBy,
    type: PROJECT_TYPES.includes(typeFilter as ProjectTypeDto)
      ? (typeFilter as ProjectTypeDto)
      : undefined,
    healthStatus: PROJECT_HEALTH_STATUSES.includes(
      healthFilter as ProjectHealthStatusDto,
    )
      ? (healthFilter as ProjectHealthStatusDto)
      : undefined,
  });

  const projects = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("projects.list.loadError"))
      : listQuery.isError
        ? t("projects.list.loadError")
        : null;

  const columns = useMemo<TableColumn<ProjectDto>[]>(() => {
    const cols: TableColumn<ProjectDto>[] = [
      {
        key: "name",
        label: t("projects.list.column.name"),
        priority: "high",
        sortable: true,
        sortKey: "name",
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
        render: (_value, row) =>
          formatProjectDays(row.consumedDays, row.soldDays),
      },
      {
        key: "phase",
        label: t("projects.list.column.phase"),
        priority: "low",
        render: (_value, row) => <ProjectPhaseBadge phase={row.phase} />,
      },
    ];

    if (canWrite) {
      cols.push({
        key: "actions",
        label: t("projects.list.actions"),
        priority: "low",
        render: (_value, row) => {
          if (row.phase == null) return null;
          if (projectNextPhase(row.phase) == null) {
            return (
              <span className="text-xs text-muted-foreground">
                {t("projects.phasePath.lastPhaseShort")}
              </span>
            );
          }
          return (
            <div
              className="flex justify-end"
              onClick={(event) => event.stopPropagation()}
            >
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label={t("projects.list.nextPhase")}
                title={t("projects.list.nextPhase")}
                onClick={() => setPhaseProject(row)}
              >
                <ChevronRight className="size-4" aria-hidden />
                <span className="hidden sm:inline">{t("projects.list.nextPhaseShort")}</span>
              </Button>
            </div>
          );
        },
      });
    }

    return cols;
  }, [canWrite]);

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={projects?.items ?? []}
        keyField="id"
        isLoading={listQuery.isPending}
        showSearch={false}
        onRowClick={(row) => router.push(`/projects/${row.id}`)}
        headerActions={
          canWrite ? (
            <Button type="button" onClick={() => setCreateOpen(true)}>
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
      {canWrite ? (
        <DrawerProjectForm open={createOpen} onOpenChange={setCreateOpen} />
      ) : null}
      {phaseProject ? (
        <ProjectPhaseAdvanceDialog
          open
          onOpenChange={(open) => {
            if (!open) setPhaseProject(null);
          }}
          project={phaseProject}
          canWrite={canWrite}
          permissionsSnapshot={permissionsSnapshot}
        />
      ) : null}
    </>
  );
}