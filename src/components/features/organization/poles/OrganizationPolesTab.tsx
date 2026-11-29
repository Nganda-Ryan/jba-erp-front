"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Can } from "@/components/auth/Can";
import ContentLayout from "@/components/cards/ContentLayout";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { DrawerPoleDetail } from "@/components/features/organization/poles/DrawerPoleDetail";
import { DrawerPoleForm } from "@/components/features/organization/poles/DrawerPoleForm";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDepartmentList } from "@/hooks/useDepartments";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { POLE_WRITE_ROLES } from "@/lib/rbac/roles";
import type { CompetencyPoleDto } from "@/types/dto/organization/competency-poles.dto";

const EMPTY_POLES: CompetencyPoleDto[] = [];

function poleMatchesSearch(pole: CompetencyPoleDto, term: string): boolean {
  if (!term) return true;
  const normalized = term.toLowerCase();
  return (
    pole.name.toLowerCase().includes(normalized) ||
    pole.code.toLowerCase().includes(normalized)
  );
}

function buildPoleColumns(options: {
  showDepartment: boolean;
  departmentNameById: Map<string, string>;
  memberCountByPoleId: Map<string, number>;
  membersKnown: boolean;
}): TableColumn<CompetencyPoleDto>[] {
  const columns: TableColumn<CompetencyPoleDto>[] = [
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
  ];

  if (options.showDepartment) {
    columns.push({
      key: "departmentId",
      label: "Direction",
      priority: "high",
      render: (_value, row) =>
        options.departmentNameById.get(row.departmentId) ?? row.departmentId,
    });
  }

  columns.push(
    {
      key: "leadUserId",
      label: "Lead",
      priority: "medium",
      render: (_value, row) =>
        row.leadUserId ? (
          <UserChip userId={row.leadUserId} />
        ) : (
          <span className="text-muted-foreground">{t("org.poles.leadUnset")}</span>
        ),
    },
    {
      key: "id",
      label: t("org.poles.table.members"),
      priority: "low",
      render: (_value, row) => {
        if (!options.membersKnown) return "…";
        return options.memberCountByPoleId.get(row.id) ?? 0;
      },
    },
  );

  return columns;
}

type OrganizationPolesTabProps = {
  active: boolean;
  detailId: string | null;
  setDetailId: (id: string | null) => void;
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
  editing: CompetencyPoleDto | null;
  setEditing: (pole: CompetencyPoleDto | null) => void;
};

export function OrganizationPolesTab({
  active,
  detailId,
  setDetailId,
  formOpen,
  setFormOpen,
  editing,
  setEditing,
}: OrganizationPolesTabProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const departmentId = searchParams.get("departmentId");
  const departmentFilter = departmentId?.trim() || null;
  const [groupedSearch, setGroupedSearch] = useState("");

  const departmentsQuery = useDepartmentList(active);
  const departments = departmentsQuery.data?.data ?? [];
  const polesQuery = useCompetencyPoleList(
    departmentFilter ? { departmentId: departmentFilter } : undefined,
    active,
  );
  const poles =
    polesQuery.data?.error || !polesQuery.data?.data ? EMPTY_POLES : polesQuery.data.data;
  const polesFailed = Boolean(polesQuery.data?.error) || polesQuery.isError;
  const polesReady = !polesQuery.isPending && !polesFailed;

  const usersForCounts = useUserList(
    { page: 1, limit: 500, order: "ASC", orderBy: "fullName" },
    active,
  );
  const membersCountsReady =
    !usersForCounts.isPending &&
    !usersForCounts.isError &&
    !usersForCounts.data?.error;

  const memberCountByPoleId = useMemo(() => {
    const map = new Map<string, number>();
    const items = usersForCounts.data?.data?.items ?? [];
    for (const user of items) {
      const poleId = user.org.poleId;
      if (!poleId) continue;
      map.set(poleId, (map.get(poleId) ?? 0) + 1);
    }
    return map;
  }, [usersForCounts.data?.data?.items]);

  const departmentNameById = new Map(
    departments.map((department) => [department.id, department.name]),
  );

  const departmentFilterOptions: Option[] = [
    { value: "", label: t("org.poles.filterAll"), keywords: ["toutes"] },
    ...departments.map((department) => ({
      value: department.id,
      label: department.name,
      keywords: [department.code],
    })),
  ];

  function setDepartmentFilter(nextId: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "poles");
    if (nextId) {
      params.set("departmentId", nextId);
    } else {
      params.delete("departmentId");
    }
    router.replace(`/organization?${params.toString()}`, { scroll: false });
  }

  const columnOptions = {
    showDepartment: Boolean(departmentFilter),
    departmentNameById,
    memberCountByPoleId,
    membersKnown: membersCountsReady,
  };

  const columns = buildPoleColumns(columnOptions);

  const polesByDepartment = useMemo(() => {
    if (departmentFilter) return null;
    const term = groupedSearch.trim();
    const grouped = new Map<string, CompetencyPoleDto[]>();
    for (const pole of poles) {
      if (!poleMatchesSearch(pole, term)) continue;
      const list = grouped.get(pole.departmentId) ?? [];
      list.push(pole);
      grouped.set(pole.departmentId, list);
    }
    return [...departments]
      .filter((department) => grouped.has(department.id))
      .sort((a, b) => a.name.localeCompare(b.name, "fr"))
      .map((department) => ({
        department,
        poles: grouped.get(department.id) ?? [],
      }));
  }, [departmentFilter, poles, departments, groupedSearch]);

  const groupedSectionColumns = buildPoleColumns({
    ...columnOptions,
    showDepartment: false,
  });

  return (
    <>
      <ContentLayout
        title={t("org.poles.title")}
        description={
          polesFailed
            ? getApiErrorMessage(polesQuery.data, t("errors.poles.load"))
            : t("org.poles.description")
        }
        actions={
          <Can rolesAny={POLE_WRITE_ROLES}>
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              {t("org.poles.new")}
            </Button>
          </Can>
        }
      >
        <div className="mb-3 flex flex-col gap-3 px-3 sm:flex-row sm:items-end">
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:max-w-xs">
            <Label htmlFor="poles-department-filter">
              {t("org.poles.filterDepartment")}
            </Label>
            <Combobox
              value={departmentFilter ?? ""}
              options={departmentFilterOptions}
              placeholder={t("org.poles.filterAll")}
              onChange={(value) => setDepartmentFilter(value || null)}
            />
          </div>
          {!departmentFilter ? (
            <div className="flex min-w-0 flex-1 flex-col gap-1.5 sm:max-w-sm">
              <Label htmlFor="poles-search">Recherche</Label>
              <Input
                id="poles-search"
                placeholder="Nom ou code"
                value={groupedSearch}
                onChange={(event) => setGroupedSearch(event.target.value)}
              />
            </div>
          ) : null}
        </div>

        {departmentFilter && polesReady && poles.length === 0 ? (
          <p className="px-3 py-4 text-sm text-muted-foreground">
            {t("org.poles.emptyFilter")}
          </p>
        ) : null}

        {departmentFilter ? (
          <ResponsiveTable
            columns={columns}
            data={poles}
            keyField="id"
            isLoading={polesQuery.isPending}
            searchPlaceholder="Nom ou code"
            searchKey={["name", "code"]}
            onRowClick={(row) => setDetailId(row.id)}
          />
        ) : (
          <div className="flex flex-col gap-6">
            {polesQuery.isPending ? (
              <ResponsiveTable
                columns={groupedSectionColumns}
                data={[]}
                keyField="id"
                isLoading
              />
            ) : null}
            {polesByDepartment?.map(({ department, poles: sectionPoles }) => (
              <section key={department.id} className="flex flex-col gap-2">
                <h3 className="px-3 text-base font-semibold">{department.name}</h3>
                <ResponsiveTable
                  columns={groupedSectionColumns}
                  data={sectionPoles}
                  keyField="id"
                  isLoading={false}
                  onRowClick={(row) => setDetailId(row.id)}
                />
              </section>
            ))}
            {polesReady &&
            (polesByDepartment?.length ?? 0) === 0 &&
            poles.length > 0 &&
            groupedSearch.trim().length > 0 ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                Aucun pôle ne correspond à la recherche.
              </p>
            ) : null}
            {polesReady && poles.length === 0 ? (
              <p className="px-3 py-4 text-sm text-muted-foreground">
                {t("org.poles.emptyFilter")}
              </p>
            ) : null}
          </div>
        )}
      </ContentLayout>

      <DrawerPoleDetail
        open={Boolean(detailId) && !formOpen}
        poleId={detailId}
        onOpenChange={(open) => {
          if (!open) setDetailId(null);
        }}
        onEdit={(pole) => {
          setEditing(pole);
          setFormOpen(true);
        }}
        onDeleted={() => setDetailId(null)}
        onMissing={() => setDetailId(null)}
      />

      {formOpen ? (
        <DrawerPoleForm
          key={editing?.id ?? "create"}
          open
          pole={editing}
          defaultDepartmentId={departmentFilter}
          onOpenChange={(open) => {
            setFormOpen(open);
            if (!open) setEditing(null);
          }}
          onSaved={() => {
            if (editing) setDetailId(editing.id);
          }}
          onMissing={() => setDetailId(null)}
        />
      ) : null}
    </>
  );
}