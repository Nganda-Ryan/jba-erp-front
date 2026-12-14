"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";

import { DrawerProjectMemberForm } from "@/components/features/projects/DrawerProjectMemberForm";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import { useProject, useProjectMembers } from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { projectMemberRoleLabel } from "@/lib/projects/project-format";
import type { ProjectMemberDto } from "@/types/dto/projects/projects.dto";

type ProjectMembersPanelProps = {
  projectId: string;
  permissionsSnapshot: EffectivePermissionLike[];
};

export function ProjectMembersPanel({
  projectId,
  permissionsSnapshot,
}: ProjectMembersPanelProps) {
  const projectQuery = useProject(projectId);
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canWrite = useCanManageProject(project?.pmUserId, permissionsSnapshot);
  const [createOpen, setCreateOpen] = useState(false);
  const membersQuery = useProjectMembers(projectId);
  const members = membersQuery.data?.error ? null : membersQuery.data?.data;
  const listError =
    membersQuery.data?.error === true
      ? getApiErrorMessage(membersQuery.data, t("projects.members.loadError"))
      : membersQuery.isError
        ? t("projects.members.loadError")
        : null;

  const columns = useMemo<TableColumn<ProjectMemberDto>[]>(
    () => [
      {
        key: "fullName",
        label: t("projects.members.column.person"),
        priority: "high",
        render: (_value, row) =>
          row.fullName ? (
            <UserChip user={{ fullName: row.fullName }} />
          ) : (
            <UserChip userId={row.userId} />
          ),
      },
      {
        key: "email",
        label: t("projects.members.column.email"),
        priority: "medium",
      },
      {
        key: "projectRole",
        label: t("projects.members.column.role"),
        priority: "high",
        render: (_value, row) => projectMemberRoleLabel(row.projectRole),
      },
      {
        key: "isProjectManager",
        label: t("projects.members.column.manager"),
        priority: "medium",
        render: (_value, row) =>
          row.isProjectManager ? (
            <Badge variant="info">{t("projects.members.yes")}</Badge>
          ) : (
            <span className="text-muted-foreground">{t("projects.members.no")}</span>
          ),
      },
    ],
    [],
  );

  return (
    <>
      {listError ? (
        <p className="mb-2 text-sm text-destructive" role="alert">
          {listError}
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={members ?? []}
        keyField="userId"
        isLoading={membersQuery.isPending}
        showSearch={false}
        headerActions={
          canWrite ? (
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus size={16} aria-hidden />
              {t("projects.members.new")}
            </Button>
          ) : null
        }
      />
      {canWrite ? (
        <DrawerProjectMemberForm
          projectId={projectId}
          open={createOpen}
          onOpenChange={setCreateOpen}
        />
      ) : null}
    </>
  );
}
