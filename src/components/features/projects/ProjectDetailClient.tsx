"use client";

import { useState } from "react";
import { ChevronRight, Info, Milestone, MoreHorizontal, Pencil, Trash2, Users } from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { DrawerProjectForm } from "@/components/features/projects/DrawerProjectForm";
import { ProjectPhaseAdvanceDialog } from "@/components/features/projects/ProjectPhaseAdvanceDialog";
import { ProjectInfoPanel } from "@/components/features/projects/ProjectInfoPanel";
import { ProjectPathPanel } from "@/components/features/projects/ProjectPathPanel";
import { ProjectMembersPanel } from "@/components/features/projects/ProjectMembersPanel";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject, useProjectDelete } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { projectNextPhase } from "@/lib/projects/project-format";

type ProjectTabId = "info" | "path" | "members";

function normalizeTab(value: string | null): ProjectTabId {
  if (value === "path" || value === "members") return value;
  if (value === "tasks") return "path";
  return "info";
}

export function ProjectDetailSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label={t("projects.detail.loading")}>
      <div className="space-y-2">
        <Skeleton className="h-4 w-56" />
        <Skeleton className="h-7 w-64" />
      </div>
      <Skeleton className="h-10 w-full max-w-lg" />
      <Skeleton className="h-48 w-full" />
    </div>
  );
}

export function ProjectDetailClient() {
  const params = useParams<{ projectId: string }>();
  const projectId = typeof params.projectId === "string" ? params.projectId : "";
  const router = useRouter();
  const searchParams = useSearchParams();
  const active = normalizeTab(searchParams.get("tab"));
  const projectQuery = useProject(projectId);
  const remove = useProjectDelete();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [phaseAdvanceOpen, setPhaseAdvanceOpen] = useState(false);

  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canManage = useCanManageProject(project?.pmUserId);
  const error =
    projectQuery.data?.error === true
      ? getApiErrorMessage(projectQuery.data, t("projects.detail.loadError"))
      : projectQuery.isError
        ? t("projects.detail.loadError")
        : null;
  const missing = projectQuery.data?.code === ErrorCode.RESOURCE_NOT_FOUND;

  function goToList() {
    router.push("/projects");
  }

  async function confirmDelete() {
    const toastId = toast.loading(t("projects.deleting"));
    const res = await remove.mutateAsync(projectId);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.projects.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("errors.RES_2003"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      return;
    }
    toast.success(t("projects.deleted"), { id: toastId });
    setDeleteOpen(false);
    goToList();
  }

  const tabs = [
    {
      id: "info" as const,
      label: t("projects.detail.tabs.info"),
      icon: Info,
      href: `/projects/${projectId}?tab=info`,
    },
    {
      id: "path" as const,
      label: t("projects.detail.tabs.path"),
      icon: Milestone,
      href: `/projects/${projectId}?tab=path`,
    },
    {
      id: "members" as const,
      label: t("projects.detail.tabs.members"),
      icon: Users,
      href: `/projects/${projectId}?tab=members`,
    },
  ];

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={project?.name ?? t("projects.detail.pageTitle")}
        titleLoading={projectQuery.isPending}
        trailPlacement="top"
        trail={[{ label: t("projects.breadcrumb.portfolio"), href: "/projects" }]}
        actions={
          canManage && project ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="shrink-0"
                  aria-label={t("projects.detail.actionsMenu")}
                >
                  <MoreHorizontal data-icon="inline-start" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="min-w-48">
                {project.phase != null && projectNextPhase(project.phase) != null ? (
                  <DropdownMenuItem onSelect={() => setPhaseAdvanceOpen(true)}>
                    <ChevronRight aria-hidden />
                    {t("projects.detail.advancePhase")}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                  <Pencil aria-hidden />
                  {t("projects.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => setDeleteOpen(true)}>
                  <Trash2 aria-hidden />
                  {t("projects.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null
        }
      />

      {error || (!projectQuery.isPending && !project) ? (
        <p className="text-sm text-destructive" role="alert">
          {error ?? (missing ? t("projects.detail.notFound") : t("projects.detail.loadError"))}
        </p>
      ) : (
        <>
          <QueryTabNav
            ariaLabel={t("projects.detail.tabs.aria")}
            tabs={tabs}
            activeId={active}
            variant="detail"
          />
          <div className="pt-5">
            {active === "info" ? <ProjectInfoPanel projectId={projectId} /> : null}
            {active === "path" ? <ProjectPathPanel projectId={projectId} /> : null}
            {active === "members" ? <ProjectMembersPanel projectId={projectId} /> : null}
          </div>
        </>
      )}

      {canManage && project ? (
        <DrawerProjectForm
          open={editOpen}
          project={project}
          onOpenChange={setEditOpen}
        />
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={t("projects.deleteTitle")}
        description={t("projects.deleteDescription")}
        confirmLabel={t("projects.deleteConfirm")}
        confirmVariant="destructive"
        onConfirm={confirmDelete}
      />

      {canManage && project?.phase != null ? (
        <ProjectPhaseAdvanceDialog
          open={phaseAdvanceOpen}
          onOpenChange={setPhaseAdvanceOpen}
          project={project}
          canWrite={canManage}
        />
      ) : null}
    </div>
  );
}
