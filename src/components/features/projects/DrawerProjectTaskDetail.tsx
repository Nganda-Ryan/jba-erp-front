"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import { TaskEntityDocuments } from "@/components/features/projects/TaskEntityDocuments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Label } from "@/components/ui/label";
import { RichTextContent } from "@/components/ui/rich-text-content";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { Skeleton } from "@/components/ui/skeleton";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject } from "@/hooks/useProjects";
import { useTask, useTaskUpdate } from "@/hooks/useTasks";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { canWorkOnTask } from "@/lib/projects/task-access";
import {
  descriptionForApi,
  normalizeDescriptionForEditor,
} from "@/lib/projects/task-description";
import {
  taskStatusBadgeVariant,
  taskStatusLabel,
} from "@/lib/projects/task-format";
import { formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";

type DrawerProjectTaskDetailProps = {
  taskId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function DrawerProjectTaskDetail({
  taskId,
  open,
  onOpenChange,
}: DrawerProjectTaskDetailProps) {
  const session = useSessionUser();
  const detailQuery = useTask(taskId, open && Boolean(taskId));
  const task = detailQuery.data?.error ? null : detailQuery.data?.data;
  const projectQuery = useProject(task?.projectId ?? "", open && Boolean(task?.projectId));
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;

  const canManage = useCanManageProject(project?.pmUserId);
  const canWork = canWorkOnTask(task, session?.userId ?? "", canManage);

  const updateTask = useTaskUpdate(taskId ?? "");
  const [descriptionDraft, setDescriptionDraft] = useState(
    normalizeDescriptionForEditor(null),
  );
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (!open || !task) return;
    setDescriptionDraft(normalizeDescriptionForEditor(task.description));
    setDirty(false);
  }, [open, task?.id, task?.description, task]);

  const loadError =
    detailQuery.data?.error === true
      ? getApiErrorMessage(detailQuery.data, t("projects.tasks.detail.loadError"))
      : detailQuery.isError
        ? t("projects.tasks.detail.loadError")
        : null;

  async function saveDescription() {
    if (!taskId || !canWork) return;
    const toastId = toast.loading(t("projects.tasks.detail.savingDescription"));
    const res = await updateTask.mutateAsync({
      description: descriptionForApi(descriptionDraft),
    });
    if (res.error || !res.data) {
      toast.error(getApiErrorMessage(res, t("errors.projects.tasks.update")), {
        id: toastId,
      });
      return;
    }
    toast.success(t("projects.tasks.detail.descriptionSaved"), { id: toastId });
    setDirty(false);
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-xl">
        <DrawerHeader className="border-b border-border px-4">
          {detailQuery.isPending ? (
            <div className="space-y-2 pr-6">
              <Skeleton className="h-7 w-4/5 max-w-sm" />
              <Skeleton className="h-6 w-56" />
            </div>
          ) : (
            <div className="space-y-2 pr-6">
              <DrawerTitle className="text-left leading-snug">
                {task?.title ?? t("projects.tasks.detail.titleFallback")}
              </DrawerTitle>
              {task ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <Badge variant={taskStatusBadgeVariant(task.status)}>
                    {taskStatusLabel(task.status)}
                  </Badge>
                  {task.isBlocked ? (
                    <Badge variant="danger">{t("projects.tasks.blocked")}</Badge>
                  ) : null}
                  {project ? (
                    <Link
                      href={`/projects/${project.id}?tab=path`}
                      className="inline-flex min-w-0 items-center gap-1 text-sm text-primary underline-offset-2 hover:underline"
                    >
                      <span className="truncate">{project.name}</span>
                      <ExternalLink size={14} className="shrink-0" aria-hidden />
                    </Link>
                  ) : null}
                </div>
              ) : null}
            </div>
          )}
        </DrawerHeader>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
          {loadError ? (
            <p className="text-sm text-destructive" role="alert">
              {loadError}
            </p>
          ) : null}

          {detailQuery.isPending ? (
            <TaskDetailSkeleton />
          ) : task ? (
            <>
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-muted-foreground">{t("projects.tasks.column.assignee")}</dt>
                  <dd className="mt-0.5">
                    {task.assigneeId ? (
                      task.assigneeName ? (
                        <UserChip user={{ fullName: task.assigneeName }} />
                      ) : (
                        <span className="text-muted-foreground">
                          {t("people.userChip.unavailable")}
                        </span>
                      )
                    ) : (
                      <span className="text-muted-foreground">
                        {t("projects.tasks.unassigned")}
                      </span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-muted-foreground">{t("projects.tasks.column.dueDate")}</dt>
                  <dd className="mt-0.5">
                    {task.dueDate
                      ? formatShortDate(task.dueDate, t("projects.tasks.noDueDate"))
                      : t("projects.tasks.noDueDate")}
                  </dd>
                </div>
              </dl>

              <div className="space-y-2">
                <Label htmlFor="task-description-editor">
                  {t("projects.tasks.detail.descriptionLabel")}
                </Label>
                {canWork ? (
                  <RichTextEditor
                    id="task-description-editor"
                    value={descriptionDraft}
                    aria-label={t("projects.tasks.detail.descriptionLabel")}
                    disabled={updateTask.isPending}
                    onChange={(html) => {
                      setDescriptionDraft(html);
                      setDirty(true);
                    }}
                  />
                ) : (
                  <RichTextContent
                    html={task.description}
                    emptyMessage={t("projects.tasks.detail.descriptionEmpty")}
                  />
                )}
              </div>

              <TaskEntityDocuments
                taskId={task.id}
                canWrite={canWork}
                enabled={open}
              />
            </>
          ) : null}
        </div>

        {canWork && task ? (
          <DrawerFooter className="flex-row justify-end gap-2 border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("projects.tasks.detail.close")}
            </Button>
            <Button
              type="button"
              disabled={!dirty || updateTask.isPending}
              onClick={() => void saveDescription()}
            >
              {updateTask.isPending
                ? t("projects.tasks.detail.savingDescription")
                : t("projects.tasks.detail.saveDescription")}
            </Button>
          </DrawerFooter>
        ) : (
          <DrawerFooter className="flex-row justify-end border-t border-border">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("projects.tasks.detail.close")}
            </Button>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}

function TaskDetailSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label={t("layout.loading")}>
      <Skeleton className="h-6 w-32" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}