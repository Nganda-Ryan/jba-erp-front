"use client";

import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { UserRound } from "lucide-react";
import { toast } from "sonner";

import { DrawerProjectTaskDetail } from "@/components/features/projects/DrawerProjectTaskDetail";
import { DrawerProjectTaskEdit } from "@/components/features/projects/DrawerProjectTaskEdit";
import { TaskGateActionsMenu } from "@/components/features/projects/TaskGateActionsMenu";
import { Card } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject } from "@/hooks/useProjects";
import { useGateTasks, useTaskStatusUpdate } from "@/hooks/useTasks";
import { useUser } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canWorkOnTask } from "@/lib/projects/task-access";
import { taskStatusLabel } from "@/lib/projects/task-format";
import { cn, formatShortDate } from "@/lib/utils";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import {
  TASK_STATUSES,
  type TaskDto,
  type TaskStatusDto,
} from "@/types/dto/projects/tasks.dto";
import { useSessionUser } from "@/store/sessionUserStore";

const KANBAN_QUERY = {
  page: 1,
  limit: 100,
  order: "DESC" as const,
  orderBy: "createdAt" as const,
};

const STATUS_SET = new Set<string>(TASK_STATUSES);

function emptyColumns(): Record<TaskStatusDto, TaskDto[]> {
  const columns = {} as Record<TaskStatusDto, TaskDto[]>;
  for (const status of TASK_STATUSES) {
    columns[status] = [];
  }
  return columns;
}

function groupByStatus(items: TaskDto[]): Record<TaskStatusDto, TaskDto[]> {
  const columns = emptyColumns();
  for (const task of items) {
    if (columns[task.status]) {
      columns[task.status].push(task);
    }
  }
  return columns;
}

function moveTaskInColumns(
  columns: Record<TaskStatusDto, TaskDto[]>,
  taskId: string,
  targetStatus: TaskStatusDto,
): Record<TaskStatusDto, TaskDto[]> {
  let task: TaskDto | undefined;
  const next = emptyColumns();
  for (const status of TASK_STATUSES) {
    for (const row of columns[status]) {
      if (row.id === taskId) {
        task = row;
      } else {
        next[status].push(row);
      }
    }
  }
  if (task) {
    next[targetStatus].push({ ...task, status: targetStatus });
  }
  return next;
}

function resolveTargetStatus(
  overId: string | number | undefined,
  taskById: Map<string, TaskDto>,
): TaskStatusDto | null {
  if (overId == null) return null;
  const id = String(overId);
  if (STATUS_SET.has(id)) return id as TaskStatusDto;
  const overTask = taskById.get(id);
  return overTask?.status ?? null;
}

function TaskKanbanAssignee({ assigneeId }: { assigneeId: string | null }) {
  const userQuery = useUser(assigneeId ?? "", assigneeId != null);
  const user = userQuery.data?.error ? null : userQuery.data?.data;

  if (!assigneeId) {
    return (
      <span
        className="flex size-8 items-center justify-center rounded-full bg-muted text-muted-foreground"
        title={t("projects.tasks.unassigned")}
      >
        <UserRound className="size-4" aria-hidden />
        <span className="sr-only">{t("projects.tasks.unassigned")}</span>
      </span>
    );
  }

  if (!user) {
    return <Skeleton className="size-8 shrink-0 rounded-full" />;
  }

  return <Avatar name={user.fullName} size="sm" />;
}

function KanbanCardFace({
  task,
  className,
  showEdit,
  onDetail,
  onEdit,
}: {
  task: TaskDto;
  className?: string;
  showEdit: boolean;
  onDetail: () => void;
  onEdit: () => void;
}) {
  return (
    <Card
      size="sm"
      className={cn(
        "cursor-pointer gap-2 overflow-visible py-2.5 shadow-sm",
        className,
      )}
    >
      <div className="relative px-3">
        <div className="absolute top-0 right-0">
          <TaskGateActionsMenu
            showEdit={showEdit}
            onDetail={onDetail}
            onEdit={onEdit}
          />
        </div>
        <p className="line-clamp-3 pr-8 text-sm font-normal leading-snug text-foreground">
          {task.title}
        </p>
      </div>
      <div className="flex items-center justify-between gap-2 px-3 pt-0.5">
        <span className="min-w-0 truncate text-xs tabular-nums text-muted-foreground">
          {task.dueDate
            ? formatShortDate(task.dueDate, t("projects.tasks.noDueDate"))
            : null}
        </span>
        <TaskKanbanAssignee assigneeId={task.assigneeId} />
      </div>
    </Card>
  );
}

function KanbanDraggableCard({
  task,
  canDrag,
  showEdit,
  onDetail,
  onEdit,
}: {
  task: TaskDto;
  canDrag: boolean;
  showEdit: boolean;
  onDetail: () => void;
  onEdit: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { status: task.status },
    disabled: !canDrag,
  });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn("touch-none", isDragging && "opacity-40")}
      {...(canDrag ? { ...listeners, ...attributes } : {})}
      onClick={() => {
        if (!isDragging) onDetail();
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onDetail();
        }
      }}
      role="button"
      tabIndex={0}
    >
      <KanbanCardFace
        task={task}
        showEdit={showEdit}
        onDetail={onDetail}
        onEdit={onEdit}
        className={canDrag ? "cursor-grab active:cursor-grabbing" : undefined}
      />
    </div>
  );
}

function KanbanColumn({
  status,
  tasks,
  canDragTask,
  onDetailTask,
  onEditTask,
  showEditForTask,
}: {
  status: TaskStatusDto;
  tasks: TaskDto[];
  canDragTask: (task: TaskDto) => boolean;
  onDetailTask: (taskId: string) => void;
  onEditTask: (taskId: string) => void;
  showEditForTask: (task: TaskDto) => boolean;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      className="flex w-64 min-w-[14.5rem] shrink-0 flex-col rounded-lg border border-border bg-muted/40"
      style={{ maxHeight: "min(32rem, 55vh)" }}
    >
      <div className="flex min-w-0 items-center gap-1.5 px-3 py-2.5">
        <h3 className="truncate text-sm font-normal text-foreground">
          {taskStatusLabel(status)}
        </h3>
        <span className="shrink-0 text-xs font-normal tabular-nums text-muted-foreground">
          {tasks.length}
        </span>
      </div>
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-[6rem] flex-1 space-y-2 overflow-y-auto px-2 pt-2 pb-3",
          isOver && "bg-muted/30 ring-1 ring-inset ring-primary/20",
        )}
      >
        {tasks.map((task) => (
          <KanbanDraggableCard
            key={task.id}
            task={task}
            canDrag={canDragTask(task)}
            showEdit={showEditForTask(task)}
            onDetail={() => onDetailTask(task.id)}
            onEdit={() => onEditTask(task.id)}
          />
        ))}
      </div>
    </div>
  );
}

type GatePathTasksKanbanProps = {
  gateId: string;
  permissionsSnapshot: EffectivePermissionLike[];
};

export function GatePathTasksKanban({ gateId, permissionsSnapshot }: GatePathTasksKanbanProps) {
  const session = useSessionUser();
  const [detailTaskId, setDetailTaskId] = useState<string | null>(null);
  const [editTaskId, setEditTaskId] = useState<string | null>(null);
  const [activeTask, setActiveTask] = useState<TaskDto | null>(null);
  const [pendingMove, setPendingMove] = useState<{
    taskId: string;
    targetStatus: TaskStatusDto;
  } | null>(null);

  const listQuery = useGateTasks(gateId, KANBAN_QUERY);
  const items = listQuery.data?.error ? null : listQuery.data?.data?.items;
  const statusUpdate = useTaskStatusUpdate();

  const serverColumns = useMemo(
    () => (items ? groupByStatus(items) : emptyColumns()),
    [items],
  );

  const columns = useMemo(() => {
    if (!pendingMove) return serverColumns;
    const row = items?.find((task) => task.id === pendingMove.taskId);
    if (row?.status === pendingMove.targetStatus) {
      return serverColumns;
    }
    return moveTaskInColumns(serverColumns, pendingMove.taskId, pendingMove.targetStatus);
  }, [items, pendingMove, serverColumns]);

  const firstProjectId = items?.[0]?.projectId ?? "";
  const projectQuery = useProject(firstProjectId, Boolean(firstProjectId));
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canManageProject = useCanManageProject(project?.pmUserId, permissionsSnapshot);

  const taskById = useMemo(() => {
    const map = new Map<string, TaskDto>();
    for (const status of TASK_STATUSES) {
      for (const task of columns[status]) {
        map.set(task.id, task);
      }
    }
    return map;
  }, [columns]);

  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("projects.gateTasks.loadError"))
      : listQuery.isError
        ? t("projects.gateTasks.loadError")
        : null;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  function canDragTask(task: TaskDto) {
    return canWorkOnTask(task, session?.userId ?? "", canManageProject);
  }

  function showEditForTask(task: TaskDto) {
    return canManageProject || canWorkOnTask(task, session?.userId ?? "", canManageProject);
  }

  function handleDragStart(event: DragStartEvent) {
    const id = String(event.active.id);
    const task = taskById.get(id);
    if (task) setActiveTask(task);
  }

  async function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const taskId = String(event.active.id);
    const task = taskById.get(taskId);
    const targetStatus = resolveTargetStatus(event.over?.id, taskById);
    if (!task || !targetStatus || targetStatus === task.status) return;
    if (!canDragTask(task)) return;

    setPendingMove({ taskId, targetStatus });

    const res = await statusUpdate.mutateAsync({ taskId, status: targetStatus });
    if (res.error || !res.data) {
      setPendingMove(null);
      toast.error(getApiErrorMessage(res, t("errors.projects.tasks.status")));
    }
  }

  if (listQuery.isPending && !items) {
    return (
      <div
        className="overflow-x-auto"
        role="status"
        aria-label={t("layout.loading")}
      >
        <div className="flex min-w-min gap-3">
        {TASK_STATUSES.map((status) => (
          <div
            key={status}
            className="flex w-64 shrink-0 flex-col gap-2 rounded-lg border border-border bg-muted/40 p-3"
          >
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-4.5rem w-full rounded-xl" />
            <Skeleton className="h-4.5rem w-full rounded-xl" />
          </div>
        ))}
        </div>
      </div>
    );
  }

  return (
    <div key={gateId} className="space-y-2">
      {listError ? (
        <p className="text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="overflow-x-auto" role="region" aria-label={t("projects.gateTasks.kanbanBoardAria")}>
          <div className="flex min-w-min gap-3">
            {TASK_STATUSES.map((status) => (
              <KanbanColumn
                key={status}
                status={status}
                tasks={columns[status]}
                canDragTask={canDragTask}
                onDetailTask={setDetailTaskId}
                onEditTask={setEditTaskId}
                showEditForTask={showEditForTask}
              />
            ))}
          </div>
        </div>
        <DragOverlay dropAnimation={null}>
          {activeTask ? (
            <KanbanCardFace
              task={activeTask}
              showEdit={false}
              onDetail={() => setDetailTaskId(activeTask.id)}
              onEdit={() => setEditTaskId(activeTask.id)}
              className="rotate-1 shadow-lg ring-2 ring-primary/20"
            />
          ) : null}
        </DragOverlay>
      </DndContext>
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