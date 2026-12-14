import type { TaskDto } from "@/types/dto/projects/tasks.dto";

/** Assignee or project manager may edit description and attach files. */
export function canWorkOnTask(
  task: Pick<TaskDto, "assigneeId"> | null | undefined,
  currentUserId: string,
  canManageProject: boolean,
): boolean {
  if (canManageProject) return true;
  if (!task?.assigneeId || !currentUserId) return false;
  return task.assigneeId === currentUserId;
}