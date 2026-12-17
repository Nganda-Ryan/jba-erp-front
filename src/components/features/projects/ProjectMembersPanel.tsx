"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { DrawerProjectMemberForm } from "@/components/features/projects/DrawerProjectMemberForm";
import { ProjectMemberRowActions } from "@/components/features/projects/ProjectMemberRowActions";
import { ProjectMemberRowTone } from "@/components/features/projects/project-member-row-tone";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useCanManageProject } from "@/hooks/useCanManageProject";
import {
  useProject,
  useProjectMemberRemove,
  useProjectMembers,
  useProjectMemberUpsert,
} from "@/hooks/useProjects";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  projectMemberRoleLabel,
  projectMemberStatusBadgeVariant,
  projectMemberStatusLabel,
} from "@/lib/projects/project-format";
import type { ProjectMemberDto } from "@/types/dto/projects/projects.dto";

export function ProjectMembersPanel({ projectId }: { projectId: string }) {
  const projectQuery = useProject(projectId);
  const project = projectQuery.data?.error ? null : projectQuery.data?.data;
  const canWrite = useCanManageProject(project?.pmUserId);
  const [createOpen, setCreateOpen] = useState(false);
  const [removeTarget, setRemoveTarget] = useState<ProjectMemberDto | null>(null);
  const [reactivateTarget, setReactivateTarget] = useState<ProjectMemberDto | null>(null);
  const membersQuery = useProjectMembers(projectId);
  const removeMember = useProjectMemberRemove(projectId);
  const upsertMember = useProjectMemberUpsert(projectId);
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
        render: (_value, row) => (
          <ProjectMemberRowTone status={row.status}>
            {row.fullName ? (
              <UserChip user={{ fullName: row.fullName }} />
            ) : (
              <span className="text-muted-foreground">
                {t("people.userChip.unavailable")}
              </span>
            )}
          </ProjectMemberRowTone>
        ),
      },
      {
        key: "email",
        label: t("projects.members.column.email"),
        priority: "medium",
        render: (_value, row) => (
          <ProjectMemberRowTone status={row.status}>{row.email}</ProjectMemberRowTone>
        ),
      },
      {
        key: "projectRole",
        label: t("projects.members.column.role"),
        priority: "high",
        render: (_value, row) => (
          <ProjectMemberRowTone status={row.status}>
            {projectMemberRoleLabel(row.projectRole)}
          </ProjectMemberRowTone>
        ),
      },
      {
        key: "status",
        label: t("projects.members.column.status"),
        priority: "high",
        filter: {
          placement: "both",
          values: [
            { value: "ACTIVE", label: t("projects.members.status.ACTIVE") },
            { value: "REMOVED", label: t("projects.members.status.REMOVED") },
          ],
        },
        render: (_value, row) => (
          <ProjectMemberRowTone status={row.status}>
            <Badge variant={projectMemberStatusBadgeVariant(row.status)}>
              {projectMemberStatusLabel(row.status)}
            </Badge>
          </ProjectMemberRowTone>
        ),
      },
      {
        key: "isProjectManager",
        label: t("projects.members.column.manager"),
        priority: "medium",
        render: (_value, row) => (
          <ProjectMemberRowTone status={row.status}>
            {row.isProjectManager ? (
              <Badge variant="info">{t("projects.members.yes")}</Badge>
            ) : (
              <span className="text-muted-foreground">{t("projects.members.no")}</span>
            )}
          </ProjectMemberRowTone>
        ),
      },
      {
        key: "actions",
        label: "",
        priority: "high",
        render: (_value, row) => {
          if (!canWrite) return null;
          return (
            <ProjectMemberRowActions
              status={row.status}
              isProjectManager={row.isProjectManager}
              onRemove={() => setRemoveTarget(row)}
              onReactivate={() => setReactivateTarget(row)}
            />
          );
        },
      },
    ],
    [canWrite],
  );

  async function confirmRemove() {
    if (!removeTarget) return;
    const toastId = toast.loading(t("projects.members.removing"));
    const res = await removeMember.mutateAsync(removeTarget.userId);
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("errors.projects.members.remove")), { id: toastId });
      return;
    }
    toast.success(t("projects.members.removed"), { id: toastId });
    setRemoveTarget(null);
  }

  async function confirmReactivate() {
    if (!reactivateTarget) return;
    const toastId = toast.loading(t("projects.members.reactivating"));
    const res = await upsertMember.mutateAsync({
      userId: reactivateTarget.userId,
      body: { projectRole: reactivateTarget.projectRole },
    });
    if (res.error) {
      toast.error(getApiErrorMessage(res, t("errors.projects.members.reactivate")), {
        id: toastId,
      });
      return;
    }
    toast.success(t("projects.members.reactivated"), { id: toastId });
    setReactivateTarget(null);
  }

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
        searchKey={["fullName", "email"]}
        searchPlaceholder={t("projects.members.search")}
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
      <ConfirmDialog
        open={Boolean(removeTarget)}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null);
        }}
        title={t("projects.members.removeTitle", undefined, {
          name: removeTarget?.fullName ?? removeTarget?.email ?? "",
        })}
        description={t("projects.members.removeDescription")}
        confirmLabel={t("projects.members.removeConfirm")}
        confirmVariant="destructive"
        pending={removeMember.isPending}
        onConfirm={confirmRemove}
      />
      <ConfirmDialog
        open={Boolean(reactivateTarget)}
        onOpenChange={(open) => {
          if (!open) setReactivateTarget(null);
        }}
        title={t("projects.members.reactivateTitle", undefined, {
          name: reactivateTarget?.fullName ?? reactivateTarget?.email ?? "",
        })}
        description={t("projects.members.reactivateDescription")}
        confirmLabel={t("projects.members.reactivateConfirm")}
        pending={upsertMember.isPending}
        onConfirm={confirmReactivate}
      />
    </>
  );
}