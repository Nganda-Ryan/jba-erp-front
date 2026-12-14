"use client";

import { useMemo, useState } from "react";

import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { GatePathTasksKanban } from "@/components/features/projects/GatePathTasksKanban";
import { DrawerProjectTaskDetail } from "@/components/features/projects/DrawerProjectTaskDetail";
import { DrawerProjectTaskEdit } from "@/components/features/projects/DrawerProjectTaskEdit";
import { TaskGateActionsMenu } from "@/components/features/projects/TaskGateActionsMenu";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Badge } from "@/components/ui/badge";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject } from "@/hooks/useProjects";
import { useGateTasks } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canWorkOnTask } from "@/lib/projects/task-access";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { useSessionUser } from "@/store/sessionUserStore";
import {
  taskStatusBadgeVariant,
  taskStatusLabel,
} from "@/lib/projects/task-format";
import { formatShortDate } from "@/lib/utils";
import {
  TASK_STATUSES,
  type TaskDto,
  type TaskStatusDto,
} from "@/types/dto/projects/tasks.dto";

export type GateTasksViewMode = "list" | "kanban";

type GatePathTasksPanelProps = {
  gateId: string;
  permissionsSnapshot: EffectivePermissionLike[];
  view?: GateTasksViewMode;
};

export function GatePathTasksPanel({
  gateId,
  permissionsSnapshot,
  view = "list",
}: GatePathTasksPanelProps) {
  if (view === "kanban") {
    return (
      <GatePathTasksKanban
        key={gateId}
        gateId={gateId}
        permissionsSnapshot={permissionsSnapshot}
      />
    );
  }
  return (
    <GatePathTasksList gateId={gateId} permissionsSnapshot={permissionsSnapshot} />
  );
}

function GatePathTasksList({
  gateId,
  permissionsSnapshot,
}: {
  gateId: string;
  permissionsSnapshot: EffectivePermissionLike[];
}) {
  const session = useSessionUser();
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState("");

  const listQuery = useGateTasks(gateId, {
    page,
    limit: pageSize,
    order: "DESC",
    orderBy: "createdAt",
    status: TASK_STATUSES.includes(statusFilter as TaskStatusDto)
      ? (statusFilter as TaskStatusDto)
      : undefined,
  });

  const tasks = listQuery.data?.error ? null : listQuery.data?.data;
  const firstProjectId = tasks?.items?.[0]?.projectId ?? "";
  const projectQuery = useProject(firstProjectId, firstProjectId.length > 0);
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canManageProject = useCanManageProject(project?.pmUserId, permissionsSnapshot);

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("projects.gateTasks.loadError"))
      : listQuery.isError
        ? t("projects.gateTasks.loadError")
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
        key: "assigneeId",
        label: t("projects.tasks.column.assignee"),
        priority: "medium",
        render: (_value, row) =>
          row.assigneeId ? (
            <UserChip userId={row.assigneeId} />
          ) : (
            <span className="text-muted-foreground">{t("projects.tasks.unassigned")}</span>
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
        key: "actions",
        label: "",
        priority: "high",
        render: (_value, row) => {
          const showEdit =
            canManageProject ||
            canWorkOnTask(row, session?.userId ?? "", canManageProject);
          return (
            <div className="flex justify-end">
              <TaskGateActionsMenu
                showEdit={showEdit}
                onDetail={() => setDetailTaskId(row.id)}
                onEdit={() => setEditTaskId(row.id)}
              />
            </div>
          );
        },
      },
    ],
    [canManageProject, session?.userId],
  );

  return (
    <div key={gateId} className="space-y-2">
      {listError ? (
        <p className="text-sm text-destructive" role="alert">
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
      <DrawerProjectTaskEdit
        taskId={editTaskId}
        open={editTaskId != null}
        onOpenChange={(next) => {
          if (!next) setEditTaskId(null);
        }}
        permissionsSnapshot={permissionsSnapshot}
      />
    </div>
  );
}

export function GatePathTasksUnavailable() {
  return <EmptyStatePanel message={t("projects.phasePath.tasksNoGate")} />;
}