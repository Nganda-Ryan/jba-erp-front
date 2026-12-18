"use client";

import {
  Activity,
  Building2,
  CalendarDays,
  FolderKanban,
  Info,
  Layers,
  User,
} from "lucide-react";

import { DetailCard, DetailFieldRow } from "@/components/cards/detail-ui";
import { ProjectEntityDocuments } from "@/components/features/projects/ProjectEntityDocuments";
import { ProjectTypeBadge } from "@/components/features/projects/ProjectTypeBadge";
import { Badge } from "@/components/ui/badge";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { t } from "@/i18n/t";
import {
  formatProjectDays,
  projectHealthBadgeVariant,
  projectHealthLabel,
} from "@/lib/projects/project-format";
import type { ProjectDto } from "@/types/dto/projects/projects.dto";

export function ProjectInfoPanel({
  project,
  canWrite,
}: {
  project: ProjectDto;
  canWrite: boolean;
}) {
  const clientName =
    project.clientId == null
      ? t("projects.detail.internalProject")
      : (project.clientName ?? t("projects.list.managerUnset"));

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
            value={
              project.pmName ? (
                <UserChip user={{ fullName: project.pmName }} />
              ) : (
                <span className="text-muted-foreground">{t("projects.list.managerUnset")}</span>
              )
            }
          />
        </DetailCard>
        <ProjectEntityDocuments projectId={project.id} canWrite={canWrite} />
      </div>
    </div>
  );
}
