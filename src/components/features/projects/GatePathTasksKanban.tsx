"use client";

import { TasksKanbanBoard } from "@/components/features/projects/TasksKanbanBoard";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject } from "@/hooks/useProjects";
import { useGateTasks } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canWorkOnTask } from "@/lib/projects/task-access";
import type { TaskDto } from "@/types/dto/projects/tasks.dto";
import { useSessionUser } from "@/store/sessionUserStore";

const KANBAN_QUERY = {
  page: 1,
  limit: 100,
  order: "DESC" as const,
  orderBy: "createdAt" as const,
};

type GatePathTasksKanbanProps = {
  gateId: string;
};

export function GatePathTasksKanban({ gateId }: GatePathTasksKanbanProps) {
  const session = useSessionUser();
  const listQuery = useGateTasks(gateId, KANBAN_QUERY);
  const items = listQuery.data?.error ? null : listQuery.data?.data?.items;

  const firstProjectId = items?.[0]?.projectId ?? "";
  const projectQuery = useProject(firstProjectId, Boolean(firstProjectId));
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canManageProject = useCanManageProject(project?.pmUserId);

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("projects.gateTasks.loadError"))
      : listQuery.isError
        ? t("projects.gateTasks.loadError")
        : null;

  function canInteractWithTask(task: TaskDto) {
    return canWorkOnTask(task, session?.userId ?? "", canManageProject);
  }

  return (
    <TasksKanbanBoard
      boardKey={gateId}
      items={items}
      isPending={listQuery.isPending}
      listError={listError}
      boardAriaLabel={t("projects.gateTasks.kanbanBoardAria")}
      canDragTask={canInteractWithTask}
      showEditForTask={canInteractWithTask}
    />
  );
}