"use client";

import { useMemo, useState } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerProjectTaskDetail } from "@/components/features/projects/DrawerProjectTaskDetail";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Badge } from "@/components/ui/badge";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useTaskList } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  taskStatusBadgeVariant,
  taskStatusLabel,
} from "@/lib/projects/task-format";
import { formatShortDate } from "@/lib/utils";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import {
  TASK_STATUSES,
  type TaskDto,
  type TaskStatusDto,
} from "@/types/dto/projects/tasks.dto";

type MyTasksClientProps = {
  permissionsSnapshot: EffectivePermissionLike[];
};

export function MyTasksClient({ permissionsSnapshot }: MyTasksClientProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState("");
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);

  const listQuery = useTaskList({
    page,
    limit: pageSize,
    order: "DESC",
    orderBy: "dueDate",
    assigneeId: "me",
    status: TASK_STATUSES.includes(statusFilter as TaskStatusDto)
      ? (statusFilter as TaskStatusDto)
      : undefined,
  });

  const tasks = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("projects.tasks.loadError"))
      : listQuery.isError
        ? t("projects.tasks.loadError")
        : null;

  const columns = useMemo<TableColumn<TaskDto>[]>(
    () => [
      {
        key: "title",
        label: t("projects.tasks.column.title"),
        priority: "high",
      },
      {
        key: "status",
        label: t("projects.tasks.column.status"),
        priority: "high",
        filter: {
          values: TASK_STATUSES.map((value) => ({
            label: taskStatusLabel(value),
            value,
          })),
        },
        render: (_value, row) => (
          <Badge variant={taskStatusBadgeVariant(row.status)}>
            {taskStatusLabel(row.status)}
          </Badge>
        ),
      },
      {
        key: "dueDate",
        label: t("projects.tasks.column.dueDate"),
        priority: "medium",
        render: (_value, row) =>
          row.dueDate
            ? formatShortDate(row.dueDate, t("projects.tasks.noDueDate"))
            : t("projects.tasks.noDueDate"),
      },
      {
        key: "assigneeId",
        label: t("projects.tasks.column.assignee"),
        priority: "low",
        render: (_value, row) =>
          row.assigneeId ? (
            <UserChip userId={row.assigneeId} />
          ) : (
            <span className="text-muted-foreground">{t("projects.tasks.unassigned")}</span>
          ),
      },
    ],
    [],
  );

  return (
    <>
      <PageBreadcrumb
        pageTitle={t("projects.tasks.my.pageTitle")}
        pageDescription={t("projects.tasks.my.pageDescription")}
      />
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={tasks?.items ?? []}
        keyField="id"
        isLoading={listQuery.isPending}
        showSearch={false}
        onRowClick={(row) => setDetailTaskId(row.id)}
        pagination={{
          totalItems: tasks?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
          onFilterChange: (next) => {
            setStatusFilter(next.status ?? "");
            setPage(1);
          },
        }}
      />
      <DrawerProjectTaskDetail
        taskId={detailTaskId}
        open={detailTaskId != null}
        onOpenChange={(next) => {
          if (!next) setDetailTaskId(null);
        }}
        permissionsSnapshot={permissionsSnapshot}
      />
    </>
  );
}