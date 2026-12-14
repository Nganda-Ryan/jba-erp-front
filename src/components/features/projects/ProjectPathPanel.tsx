"use client";

import { ProjectPhasePath } from "@/components/features/projects/ProjectPhasePath";
import { Skeleton } from "@/components/ui/skeleton";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";

function ProjectPathPanelSkeleton() {
  return (
    <div className="space-y-3" role="status" aria-label={t("projects.phasePath.loading")}>
      <div className="flex gap-1">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-12 flex-1" />
        ))}
      </div>
      <Skeleton className="h-[min(28rem,70vh)] w-full rounded-xl" />
    </div>
  );
}

export function ProjectPathPanel({
  projectId,
  permissionsSnapshot,
}: {
  projectId: string;
  permissionsSnapshot: EffectivePermissionLike[];
}) {
  const projectQuery = useProject(projectId);
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canWrite = useCanManageProject(project?.pmUserId, permissionsSnapshot);
  const error =
    projectQuery.data?.error === true
      ? getApiErrorMessage(projectQuery.data, t("projects.detail.loadError"))
      : projectQuery.isError
        ? t("projects.detail.loadError")
        : null;

  if (projectQuery.isPending) {
    return <ProjectPathPanelSkeleton />;
  }

  if (error || !project) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {error ?? t("projects.detail.notFound")}
      </p>
    );
  }

  return (
    <ProjectPhasePath
      projectId={project.id}
      phase={project.phase}
      canWrite={canWrite}
      permissionsSnapshot={permissionsSnapshot}
      syncSearchParams
    />
  );
}