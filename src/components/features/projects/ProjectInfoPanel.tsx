"use client";

import {
  Activity,
  Building2,
  CalendarDays,
  FolderKanban,
  Info,
  Layers,
  Paperclip,
  User,
} from "lucide-react";

import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { ProjectDocumentListSkeleton } from "@/components/features/projects/ProjectDocumentListSkeleton";
import { ProjectEntityDocuments } from "@/components/features/projects/ProjectEntityDocuments";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useClient } from "@/hooks/useClients";
import { useProject } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  formatProjectDays,
  projectHealthBadgeVariant,
  projectHealthLabel,
} from "@/lib/projects/project-format";

function ProjectInfoPanelSkeleton({ canWrite }: { canWrite: boolean }) {
  return (
    <div
      className="space-y-3"
      role="status"
      aria-label={t("projects.detail.loading")}
    >
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <DetailCard
          title={t("projects.detail.infoTitle")}
          icon={Info}
          contentColumns={2}
        >
          {Array.from({ length: 7 }, (_, index) => (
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
          action={canWrite ? <Skeleton className="h-8 w-20" /> : undefined}
        >
          <ProjectDocumentListSkeleton />
        </DetailCard>
      </div>
    </div>
  );
}

export function ProjectInfoPanel({
  projectId,
  permissionsSnapshot,
}: {
  projectId: string;
  permissionsSnapshot: EffectivePermissionLike[];
}) {
  const projectQuery = useProject(projectId);
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canWrite = useCanManageProject(project?.pmUserId, permissionsSnapshot);
  const clientQuery = useClient(project?.clientId);
  const error =
    projectQuery.data?.error === true
      ? getApiErrorMessage(projectQuery.data, t("projects.detail.loadError"))
      : projectQuery.isError
        ? t("projects.detail.loadError")
        : null;

  const clientName =
    project?.clientId == null
      ? t("projects.detail.internalProject")
      : clientQuery.data?.error
        ? t("projects.detail.clientRestricted")
        : (clientQuery.data?.data?.name ?? "—");

  if (projectQuery.isPending) {
    return <ProjectInfoPanelSkeleton canWrite={canWrite} />;
  }
  if (error || !project) {
    return (
      <p className="text-sm text-destructive">{error ?? t("projects.detail.notFound")}</p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <DetailCard title={t("projects.detail.infoTitle")} icon={Info} contentColumns={2}>
          <DetailFieldRow
            icon={FolderKanban}
            label={t("projects.detail.field.name")}
            value={project.name}
          />
          <DetailFieldRow
            icon={Layers}
            label={t("projects.detail.field.type")}
            value={<ProjectTypeBadge type={project.type} />}
          />
          <DetailFieldRow
            icon={Activity}
            label={t("projects.detail.field.health")}
            value={
              <Badge variant={projectHealthBadgeVariant(project.healthStatus)}>
                {projectHealthLabel(project.healthStatus)}
              </Badge>
            }
          />
          <DetailFieldRow
            icon={CalendarDays}
            label={t("projects.detail.field.days")}
            value={formatProjectDays(project.consumedDays, project.soldDays)}
          />
          <DetailFieldRow
            icon={Building2}
            label={t("projects.detail.field.client")}
            value={clientName}
          />
          <DetailFieldRow
            icon={User}
            label={t("projects.detail.field.pm")}
            value={<UserChip userId={project.pmUserId} />}
          />
        </DetailCard>
        <ProjectEntityDocuments projectId={project.id} canWrite={canWrite} />
      </div>
    </div>
  );
}
