"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { Can } from "@/components/auth/Can";
import ContentLayout from "@/components/cards/ContentLayout";
import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { DrawerCreateAccount } from "@/components/features/people/DrawerCreateAccount";
import { PeopleRowActions } from "@/components/features/people/PeopleRowActions";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { Button } from "@/components/ui/button";
import { Combobox, type Option } from "@/components/ui/combobox";
import { Label } from "@/components/ui/label";
import { useCompetencyPoleList } from "@/hooks/useCompetencyPoles";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { USER_ACCOUNT_ADMIN_ROLES } from "@/lib/rbac/roles";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

const PEOPLE_SEARCH_DEBOUNCE_MS = 300;

function parseStatusParam(value: string | null): "active" | "inactive" | "all" {
  if (value === "inactive" || value === "all") return value;
  return "active";
}

function statusToIsActive(status: "active" | "inactive" | "all"): boolean | undefined {
  if (status === "all") return undefined;
  return status === "active";
}

export function PeopleDirectoryClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(1, Number.parseInt(searchParams.get("page") ?? "1", 10) || 1);
  const pageSize = Math.max(
    10,
    Number.parseInt(searchParams.get("limit") ?? "20", 10) || 20,
  );
  const q = searchParams.get("q") ?? "";
  const poleId = searchParams.get("poleId") ?? "";
  const status = parseStatusParam(searchParams.get("status"));
  const isActive = statusToIsActive(status);

  const [createOpen, setCreateOpen] = useState(false);

  const replaceParams = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (!value) params.delete(key);
        else params.set(key, value);
      }
      router.replace(
        params.toString() ? `${pathname}?${params.toString()}` : pathname,
        { scroll: false },
      );
    },
    [pathname, router, searchParams],
  );

  const polesQuery = useCompetencyPoleList();
  const poles = polesQuery.data?.data ?? [];
  const poleNameById = useMemo(
    () => new Map(poles.map((pole) => [pole.id, pole.name])),
    [poles],
  );

  const listQuery = useUserList({
    page,
    limit: pageSize,
    order: "ASC",
    orderBy: "fullName",
    q: q.trim() || undefined,
    poleId: poleId || undefined,
    isActive,
  });

  const users = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("errors.users.list"))
      : listQuery.isError
        ? t("errors.users.list")
        : null;

  const statusOptions: Option[] = [
    { value: "active", label: t("people.filter.statusActive") },
    { value: "inactive", label: t("people.filter.statusInactive") },
    { value: "all", label: t("people.filter.statusAll") },
  ];

  const poleOptions: Option[] = [
    { value: "", label: t("people.filter.poleAll"), keywords: ["toutes"] },
    ...poles.map((pole) => ({
      value: pole.id,
      label: pole.name,
      keywords: [pole.code],
    })),
  ];

  const columns = useMemo<TableColumn<UserResponseDto>[]>(
    () => [
      {
        key: "fullName",
        label: t("people.table.collaborator"),
        priority: "high",
        render: (_value, row) => <UserChip userId={row.userId} />,
      },
      {
        key: "org",
        label: t("people.table.pole"),
        priority: "high",
        render: (_value, row) =>
          row.org.poleId
            ? (poleNameById.get(row.org.poleId) ?? row.org.poleId)
            : t("people.poleUnset"),
      },
      {
        key: "isActive",
        label: t("people.table.status"),
        priority: "high",
        render: (_value, row) => <AccountStatusBadge isActive={row.isActive} />,
      },
      {
        key: "actions",
        label: "",
        priority: "low",
        render: (_value, row) => (
          <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
            <PeopleRowActions user={row} />
          </div>
        ),
      },
    ],
    [poleNameById],
  );

  const filterBar = (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="people-filter-status">{t("people.filter.status")}</Label>
        <Combobox
          value={status}
          options={statusOptions}
          onChange={(value) => {
            replaceParams({
              status: value || "active",
              page: "1",
            });
          }}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="people-filter-pole">{t("people.filter.pole")}</Label>
        <Combobox
          value={poleId}
          options={poleOptions}
          placeholder={t("people.filter.poleAll")}
          onChange={(value) => {
            replaceParams({
              poleId: value || null,
              page: "1",
            });
          }}
        />
      </div>
    </div>
  );

  return (
    <>
      <ContentLayout
        title={t("people.title")}
        description={
          listError
            ? listError
            : users
              ? t("people.descriptionCount", undefined, { count: users.meta.total })
              : t("people.description")
        }
        actions={
          <Can rolesAny={USER_ACCOUNT_ADMIN_ROLES}>
            <Button type="button" onClick={() => setCreateOpen(true)}>
              {t("people.new")}
            </Button>
          </Can>
        }
      >
        <ResponsiveTable
          columns={columns}
          data={users?.items ?? []}
          keyField="userId"
          isLoading={listQuery.isPending}
          searchPlaceholder={t("people.search")}
          searchDebounceMs={PEOPLE_SEARCH_DEBOUNCE_MS}
          initialSearch={q}
          filterExtras={filterBar}
          getRowClassName={(row) =>
            row.isActive ? "" : "opacity-60 saturate-50"
          }
          onRowClick={(row) => router.push(`/people/${row.userId}`)}
          pagination={{
            totalItems: users?.meta.total ?? 0,
            currentPage: page,
            pageSize,
            order: "ASC",
            orderBy: "fullName",
            onPageChange: (nextPage) => replaceParams({ page: String(nextPage) }),
            onPageSizeChange: (size) =>
              replaceParams({ limit: String(size), page: "1" }),
            onSearchChange: (term) => replaceParams({ q: term || null, page: "1" }),
          }}
        />
      </ContentLayout>

      {createOpen ? (
        <DrawerCreateAccount open onOpenChange={setCreateOpen} />
      ) : null}
    </>
  );
}