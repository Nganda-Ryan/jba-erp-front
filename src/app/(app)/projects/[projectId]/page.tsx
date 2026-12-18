"use client";

import { useState } from "react";
import {
  ChevronRight,
  Info,
  Milestone,
  MoreHorizontal,
  Paperclip,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import { DetailCard } from "@/components/cards/detail-ui";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, QueryTabNavSkeleton } from "@/components/common/QueryTabNav";
import { DrawerProjectForm } from "@/components/features/projects/DrawerProjectForm";
import { ProjectDocumentListSkeleton } from "@/components/features/projects/ProjectDocumentListSkeleton";
import { ProjectInfoPanel } from "@/components/features/projects/ProjectInfoPanel";
import { ProjectMembersPanel } from "@/components/features/projects/ProjectMembersPanel";
import { ProjectPhaseAdvanceDialog } from "@/components/features/projects/ProjectPhaseAdvanceDialog";
import { ProjectPhasePath } from "@/components/features/projects/ProjectPhasePath";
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
import { useCanAccess } from "@/hooks/useCan";
import { useProject, useProjectDelete } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { projectNextPhase } from "@/lib/projects/project-format";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

function ProjectDetailSkeleton() {
  return (
    <div className="space-y-4" role="status" aria-label={t("layout.loading")}>
      <QueryTabNavSkeleton tabCount={3} />
      <div className="grid grid-cols-1 items-start gap-3 pt-5 lg:grid-cols-2">
        <DetailCard title={t("projects.detail.infoTitle")} icon={Info} contentColumns={2}>
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex items-start gap-3 py-2.5">
              <Skeleton className="mt-0.5 size-6 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1">
                <Skeleton className="h-2.5 w-20" />
                <Skeleton className="mt-1.5 h-4 w-2/5" />
              </div>
            </div>
          ))}
        </DetailCard>
        <DetailCard
          title={t("projects.documents.cardTitle")}
          icon={Paperclip}
          contentLayout="list"
        >
          <ProjectDocumentListSkeleton />
        </DetailCard>
      </div>
    </div>
  );
}

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = typeof params.projectId === "string" ? params.projectId : "";
  const router = useRouter();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab");
  const active = tab === "path" || tab === "members" ? tab : tab === "tasks" ? "path" : "info";

  const projectQuery = useProject(projectId);
  const remove = useProjectDelete();
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [phaseAdvanceOpen, setPhaseAdvanceOpen] = useState(false);

  const project = projectQuery.data?.error ? null : (projectQuery.data?.data ?? null);
  const manage = useCanAccess(CATALOG_PERMISSION.projectsWrite, project?.pmUserId);
  const canManage = Boolean(project) && manage.loaded && manage.allowed;
  const denied = projectQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN || projectQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const missing = projectQuery.data?.code === ErrorCode.RESOURCE_NOT_FOUND;
  const loadError =
    projectQuery.data?.error === true && !denied
      ? getApiErrorMessage(projectQuery.data, t("projects.detail.loadError"))
      : projectQuery.isError
        ? t("projects.detail.loadError")
        : null;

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
    router.push("/projects");
  }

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
                    <ChevronRight className="text-muted-foreground" aria-hidden />
                    {t("projects.detail.advancePhase")}
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem onSelect={() => setEditOpen(true)}>
                  <Pencil className="text-muted-foreground" aria-hidden />
                  {t("projects.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => setDeleteOpen(true)}>
                  <Trash2 className="text-destructive" aria-hidden />
                  {t("projects.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null
        }
      />

      <Guard
        loaded={!projectQuery.isPending}
        allowed={!denied}
        loading={<ProjectDetailSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {loadError || !project ? (
          <p className="text-sm text-destructive" role="alert">
            {loadError ?? (missing ? t("projects.detail.notFound") : t("projects.detail.loadError"))}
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
              {active === "info" ? (
                <ProjectInfoPanel project={project} canWrite={canManage} />
              ) : null}
              {active === "path" ? (
                <ProjectPhasePath
                  projectId={project.id}
                  phase={project.phase}
                  canWrite={canManage}
                  syncSearchParams
                />
              ) : null}
              {active === "members" ? (
                <ProjectMembersPanel projectId={project.id} canWrite={canManage} />
              ) : null}
            </div>
          </>
        )}

        {canManage && project ? (
          <DrawerProjectForm open={editOpen} project={project} onOpenChange={setEditOpen} />
        ) : null}

        <ConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title={t("projects.deleteTitle")}
          description={t("projects.deleteDescription")}
          confirmLabel={t("projects.deleteConfirm")}
          confirmVariant="destructive"
          pending={remove.isPending}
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
      </Guard>
    </div>
  );
}
