"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { CanCatalog } from "@/components/auth/CanCatalog";
import ContentLayout from "@/components/cards/ContentLayout";
import { UserChip } from "@/components/features/organization/departments/UserChip";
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
import { indexOrgUserList } from "@/lib/organization/org-user-list-index";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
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
  userChipByUserId: Map<string, { fullName: string }>;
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
      render: (_value, row) => {
        if (!row.leadUserId) {
          return (
            <span className="text-muted-foreground">{t("org.poles.leadUnset")}</span>
          );
        }
        if (!options.membersKnown) {
          return <span className="text-muted-foreground">…</span>;
        }
        const lead = options.userChipByUserId.get(row.leadUserId);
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
  formOpen: boolean;
  setFormOpen: (open: boolean) => void;
  editing: CompetencyPoleDto | null;
  setEditing: (pole: CompetencyPoleDto | null) => void;
};

export function OrganizationPolesTab({
  active,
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

  const { memberCountByPoleId, userChipByUserId } = useMemo(
    () => indexOrgUserList(usersForCounts.data?.data?.items ?? []),
    [usersForCounts.data?.data?.items],
  );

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
    userChipByUserId,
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
          <CanCatalog permission={CATALOG_PERMISSION.polesWrite}>
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              {t("org.poles.new")}
            </Button>
          </CanCatalog>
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
            onRowClick={(row) => router.push(`/poles/${row.id}`)}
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
                  onRowClick={(row) => router.push(`/poles/${row.id}`)}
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
          onSaved={() => undefined}
          onMissing={() => undefined}
        />
      ) : null}
    </>
  );
}