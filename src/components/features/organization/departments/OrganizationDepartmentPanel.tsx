"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { CanCatalog } from "@/components/auth/CanCatalog";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { DrawerPoleForm } from "@/components/features/organization/poles/DrawerPoleForm";
import { PoleTableRowActions } from "@/components/features/organization/poles/PoleTableRowActions";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useDepartment } from "@/hooks/useDepartments";
import { useCompetencyPoleDelete } from "@/hooks/useCompetencyPoles";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { indexOrgUserList } from "@/lib/organization/org-user-list-index";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";
import type { DepartmentDto } from "@/types/dto/organization/departments.dto";

const EMPTY_POLES: CompetencyPoleDto[] = [];

export function OrganizationDepartmentPanel({
  department,
  formOpen,
  editingPole,
  onEditingPoleChange,
  onFormOpenChange,
}: {
  department: DepartmentDto;
  formOpen: boolean;
  editingPole: CompetencyPoleDto | null;
  onEditingPoleChange: (pole: CompetencyPoleDto | null) => void;
  onFormOpenChange: (open: boolean) => void;
}) {
  const departmentQuery = useDepartment(department.id);
  const removePole = useCompetencyPoleDelete();
  const polesFailed = Boolean(departmentQuery.data?.error) || departmentQuery.isError;
  const poles =
    polesFailed || !departmentQuery.data?.data
      ? EMPTY_POLES
      : departmentQuery.data.data.poles;

  const usersForCounts = useUserList({
    page: 1,
    limit: 100,
    order: "ASC",
    orderBy: "fullName",
  });
  const membersCountsReady =
    !usersForCounts.isPending &&
    !usersForCounts.isError &&
    !usersForCounts.data?.error;

  const { memberCountByPoleId, userChipByUserId } = useMemo(
    () => indexOrgUserList(usersForCounts.data?.data?.items ?? []),
    [usersForCounts.data?.data?.items],
  );

  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<CompetencyPoleDto | null>(null);

  const columns = useMemo<TableColumn<CompetencyPoleDto>[]>(() => {
    const base: TableColumn<CompetencyPoleDto>[] = [
      {
        key: "name",
        label: t("org.department.panel.poleColumn"),
        priority: "high",
        render: (_value, row) => (
          <span className="inline-flex flex-wrap items-center gap-2">
            <span className="font-medium">{row.name}</span>
            <Badge variant="secondary" className="font-normal">
              {row.code}
            </Badge>
          </span>
        ),
      },
      {
        key: "leadUserId",
        label: t("org.poles.detail.field.lead"),
        priority: "high",
        render: (_value, row) => {
          if (!row.leadUserId) {
            return (
              <span className="text-muted-foreground">{t("org.poles.leadUnset")}</span>
            );
          }
          if (!membersCountsReady) {
            return <span className="text-muted-foreground">…</span>;
          }
          const lead = userChipByUserId.get(row.leadUserId);
          if (!lead) {
            return (
              <span className="text-muted-foreground">
                {t("people.userChip.unavailable")}
              </span>
            );
          }
          return <UserChip user={lead} />;
        },
      },
    ];

    base.push({
      key: "actions",
      label: t("org.poles.table.actions"),
      priority: "low",
      render: (_value, row) => (
        <CanCatalog permission={CATALOG_PERMISSION.polesWrite}>
          <PoleTableRowActions
            pole={row}
            deleteBlocked={
              membersCountsReady && (memberCountByPoleId.get(row.id) ?? 0) > 0
            }
            onEdit={(pole) => {
              onEditingPoleChange(pole);
              onFormOpenChange(true);
            }}
            onDelete={setDeleteTarget}
          />
        </CanCatalog>
      ),
    });

    return base;
  }, [
    memberCountByPoleId,
    membersCountsReady,
    onEditingPoleChange,
    onFormOpenChange,
    userChipByUserId,
  ]);

  async function confirmDeletePole() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("org.poles.form.deleting"));
    const res = await removePole.mutateAsync(deleteTarget.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.poles.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("org.poles.deleteHasMembers"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      return;
    }
    toast.success(t("org.poles.deleted"), { id: toastId });
    setDeleteTarget(null);
  }

  return (
    <div className="flex flex-col gap-3">
      {polesFailed ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(departmentQuery.data, t("errors.departments.unavailable"))}
        </p>
      ) : (
        <ResponsiveTable
          columns={columns}
          data={poles}
          keyField="id"
          isLoading={departmentQuery.isPending}
          searchPlaceholder={t("org.department.panel.searchPlaceholder")}
          searchKey={["name", "code"]}
          onRowClick={(row) => router.push(`/poles/${row.id}`)}
        />
      )}

      {formOpen ? (
        <DrawerPoleForm
          key={editingPole?.id ?? "create"}
          open
          pole={editingPole}
          defaultDepartmentId={department.id}
          onOpenChange={(open) => {
            onFormOpenChange(open);
            if (!open) onEditingPoleChange(null);
          }}
          onSaved={() => undefined}
          onMissing={() => undefined}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={t("org.poles.detail.deleteTitle")}
        description={t("org.poles.detail.deleteDescription", undefined, {
          name: deleteTarget?.name ?? t("org.poles.detail.selectedFallback"),
        })}
        confirmLabel={t("org.poles.detail.deleteConfirm")}
        confirmVariant="destructive"
        pending={removePole.isPending}
        onConfirm={() => void confirmDeletePole()}
      />
    </div>
  );
}