"use client";

import { useState } from "react";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { type GateTasksViewMode } from "@/components/features/projects/GatePathTasksPanel";
import { DrawerProjectTaskDetail } from "@/components/features/projects/DrawerProjectTaskDetail";
import { MyTasksKanban } from "@/components/features/projects/MyTasksKanban";
import { TasksViewModeToggle } from "@/components/features/projects/TasksViewModeToggle";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useCan } from "@/hooks/useCan";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { useTaskList } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  taskStatusBadgeVariant,
  taskStatusLabel,
} from "@/lib/projects/task-format";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { cn, formatShortDate } from "@/lib/utils";
import {
  TASK_STATUSES,
  type TaskDto,
  type TaskStatusDto,
} from "@/types/dto/projects/tasks.dto";

function MyTasksKanbanSkeleton() {
  return (
    <div
      className="flex min-h-[16rem] flex-1 flex-col"
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="min-h-0 flex-1 overflow-x-auto">
        <div className="flex h-full min-w-min gap-3">
          {TASK_STATUSES.map((status) => (
            <div
              key={status}
              className="flex h-full w-64 shrink-0 flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3"
            >
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-4.5rem w-full rounded-xl" />
              <Skeleton className="h-4.5rem w-full rounded-xl" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ProjectTasksPage() {
  const loaded = usePermissionsLoaded();
  const canReadProjects = useCan(CATALOG_PERMISSION.projectsRead);
  const canBrowseProjects = useCan(CATALOG_PERMISSION.projectsBrowse);
  const allowed = canReadProjects || canBrowseProjects;

  const [viewMode, setViewMode] = useState<GateTasksViewMode>("list");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [statusFilter, setStatusFilter] = useState("");
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);

  const listQuery = useTaskList(
    {
      page,
      limit: pageSize,
      order: "DESC",
      orderBy: "dueDate",
      assigneeId: "me",
      status: TASK_STATUSES.includes(statusFilter as TaskStatusDto)
        ? (statusFilter as TaskStatusDto)
        : undefined,
    },
    loaded && allowed && viewMode === "list",
  );

  const tasks = listQuery.data?.error ? null : listQuery.data?.data;
  const denied =
    listQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    listQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const listError =
    listQuery.data?.error === true && !denied
      ? getApiErrorMessage(listQuery.data, t("projects.tasks.loadError"))
      : listQuery.isError
        ? t("projects.tasks.loadError")
        : null;
  const isForbidden = !allowed || (viewMode === "list" && denied);

  const columns: TableColumn<TaskDto>[] = [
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
          row.assigneeName ? (
            <UserChip user={{ fullName: row.assigneeName }} />
          ) : (
            <span className="text-muted-foreground">
              {t("people.userChip.unavailable")}
            </span>
          )
        ) : (
          <span className="text-muted-foreground">{t("projects.tasks.unassigned")}</span>
        ),
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        // Épouse la hauteur utile de l'écran ; garde 16 px sous les colonnes sur desktop (pb-24 de AppShell).
        viewMode === "kanban" && "min-h-0 flex-1 lg:-mb-20",
      )}
    >
      <PageBreadcrumb
        pageTitle={t("projects.tasks.my.pageTitle")}
        pageDescription={t("projects.tasks.my.pageDescription")}
        actions={<TasksViewModeToggle value={viewMode} onChange={setViewMode} />}
      />

      <Guard
        loaded={loaded}
        allowed={!isForbidden}
        loading={
          viewMode === "kanban" ? (
            <MyTasksKanbanSkeleton />
          ) : (
            <ResponsiveTable
              columns={columns}
              data={[]}
              keyField="id"
              isLoading
              showSearch={false}
            />
          )
        }
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {viewMode === "kanban" ? (
          <MyTasksKanban />
        ) : (
          <>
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
              canWrite={false}
              onOpenChange={(next) => {
                if (!next) setDetailTaskId(null);
              }}
            />
          </>
        )}
      </Guard>
    </div>
  );
}
