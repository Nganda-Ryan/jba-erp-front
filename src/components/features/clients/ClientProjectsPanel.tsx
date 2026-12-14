"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { ProjectPhaseBadge } from "@/components/features/projects/ProjectPhaseBadge";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useClientProjects } from "@/hooks/useClients";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  formatProjectDays,
  projectHealthBadgeVariant,
  projectHealthLabel,
} from "@/lib/projects/project-format";
import type { ProjectDto } from "@/types/dto/projects/projects.dto";

type ClientProjectsPanelProps = {
  clientId: string;
};

export function ClientProjectsPanel({ clientId }: ClientProjectsPanelProps) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"createdAt" | "name">("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");

  const listQuery = useClientProjects(clientId, {
    page,
    limit: pageSize,
    order,
    orderBy,
  });

  const projects = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("clients.detail.projects.loadError"))
      : listQuery.isError
        ? t("clients.detail.projects.loadError")
        : null;

  const columns = useMemo<TableColumn<ProjectDto>[]>(
    () => [
      {
        key: "name",
        label: t("clients.detail.projects.column.name"),
        priority: "high",
        sortable: true,
        sortKey: "name",
      },
      {
        key: "type",
        label: t("clients.detail.projects.column.type"),
        priority: "medium",
        render: (_value, row) => <ProjectTypeBadge type={row.type} />,
      },
      {
        key: "healthStatus",
        label: t("clients.detail.projects.column.health"),
        priority: "high",
        render: (_value, row) => (
          <Badge variant={projectHealthBadgeVariant(row.healthStatus)}>
            {projectHealthLabel(row.healthStatus)}
          </Badge>
        ),
      },
      {
        key: "consumedDays",
        label: t("clients.detail.projects.column.days"),
        priority: "medium",
        render: (_value, row) =>
          formatProjectDays(row.consumedDays, row.soldDays),
      },
      {
        key: "phase",
        label: t("clients.detail.projects.column.phase"),
        priority: "low",
        render: (_value, row) => <ProjectPhaseBadge phase={row.phase} />,
      },
    ],
    [],
  );

  if (listError) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {listError}
      </p>
    );
  }

  const items = projects?.items ?? [];
  const loading = listQuery.isPending;

  if (!loading && items.length === 0) {
    return <EmptyStatePanel message={t("clients.detail.projects.empty")} />;
  }

  return (
    <ResponsiveTable
      columns={columns}
      data={items}
      keyField="id"
      isLoading={loading}
      showSearch={false}
      onRowClick={(row) => router.push(`/projects/${row.id}`)}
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
        onSortChange: (nextOrderBy, nextOrder) => {
          if (nextOrderBy === "name" || nextOrderBy === "createdAt") {
            setOrderBy(nextOrderBy);
            setOrder(nextOrder);
            setPage(1);
          }
        },
      }}
    />
  );
}