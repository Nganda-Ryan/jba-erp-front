"use client";

import { useMemo, useState } from "react";

import { UserChip } from "@/components/features/organization/departments/UserChip";
import { DrawerPoleDetail } from "@/components/features/organization/poles/DrawerPoleDetail";
import { DrawerPoleForm } from "@/components/features/organization/poles/DrawerPoleForm";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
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
  const polesQuery = useCompetencyPoleList({ departmentId: department.id });
  const polesFailed = Boolean(polesQuery.data?.error) || polesQuery.isError;
  const poles =
    polesFailed || !polesQuery.data?.data
      ? EMPTY_POLES
      : polesQuery.data.data;

  const [poleDetailId, setPoleDetailId] = useState<string | null>(null);

  const columns = useMemo<TableColumn<CompetencyPoleDto>[]>(
    () => [
      {
        key: "name",
        label: "Pôle",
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
        label: "Lead",
        priority: "high",
        render: (_value, row) =>
          row.leadUserId ? (
            <UserChip userId={row.leadUserId} />
          ) : (
            <span className="text-muted-foreground">{t("org.poles.leadUnset")}</span>
          ),
      },
    ],
    [],
  );

  return (
    <div className="flex flex-col gap-3">
      {polesFailed ? (
        <p className="text-sm text-destructive" role="alert">
          {getApiErrorMessage(polesQuery.data, t("errors.poles.load"))}
        </p>
      ) : (
        <ResponsiveTable
          columns={columns}
          data={poles}
          keyField="id"
          isLoading={polesQuery.isPending}
          searchPlaceholder="Nom ou code"
          searchKey={["name", "code"]}
          onRowClick={(row) => setPoleDetailId(row.id)}
        />
      )}

      <DrawerPoleDetail
        open={Boolean(poleDetailId) && !formOpen}
        poleId={poleDetailId}
        onOpenChange={(open) => {
          if (!open) setPoleDetailId(null);
        }}
        onEdit={(pole) => {
          onEditingPoleChange(pole);
          onFormOpenChange(true);
        }}
        onDeleted={() => setPoleDetailId(null)}
        onMissing={() => setPoleDetailId(null)}
      />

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
          onSaved={() => {
            if (editingPole) setPoleDetailId(editingPole.id);
          }}
          onMissing={() => setPoleDetailId(null)}
        />
      ) : null}
    </div>
  );
}
