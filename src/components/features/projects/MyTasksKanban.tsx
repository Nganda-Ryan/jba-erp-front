"use client";

import { TasksKanbanBoard } from "@/components/features/projects/TasksKanbanBoard";
import { useTaskList } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canWorkOnTask } from "@/lib/projects/task-access";
import { useSessionUser } from "@/store/sessionUserStore";

const KANBAN_QUERY = {
  page: 1,
  limit: 100,
  order: "DESC" as const,
  orderBy: "dueDate" as const,
  assigneeId: "me" as const,
};

export function MyTasksKanban() {
  const session = useSessionUser();
  const userId = session?.userId ?? "";

  const listQuery = useTaskList(KANBAN_QUERY);
  const items = listQuery.data?.error ? null : listQuery.data?.data?.items;

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("projects.tasks.loadError"))
      : listQuery.isError
        ? t("projects.tasks.loadError")
        : null;

  function canInteractWithTask(task: Parameters<typeof canWorkOnTask>[0]) {
    return canWorkOnTask(task, userId, false);
  }

  return (
    <TasksKanbanBoard
      boardKey="my-tasks"
      items={items}
      isPending={listQuery.isPending}
      listError={listError}
      boardAriaLabel={t("projects.tasks.my.kanbanBoardAria")}
      canDragTask={canInteractWithTask}
      showEditForTask={canInteractWithTask}
      canWrite={false}
      fillHeight
    />
  );
}