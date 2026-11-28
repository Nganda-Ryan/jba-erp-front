"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import ContentLayout from "@/components/cards/ContentLayout";
import { Badge } from "@/components/ui/badge";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useUserList } from "@/hooks/useUsers";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { roleLabel } from "@/lib/rbac/roles";
import type { UserResponseDto } from "@/types/dto/users/users.dto";

export function DirectoryClient() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [q, setQ] = useState("");
  const [orderBy, setOrderBy] = useState<"fullName" | "email">("fullName");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [status, setStatus] = useState("");

  const listQuery = useUserList({
    page,
    limit: pageSize,
    order,
    orderBy,
    q: q.trim() || undefined,
    isActive: status === "true" ? true : status === "false" ? false : undefined,
  });
  const users = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("errors.users.list"))
      : listQuery.isError
        ? t("errors.users.list")
        : null;

  const columns = useMemo<TableColumn<UserResponseDto>[]>(
    () => [
      {
        key: "fullName",
        label: "Nom",
        priority: "high",
        sortable: true,
        sortKey: "fullName",
      },
      {
        key: "email",
        label: "Email",
        priority: "high",
        sortable: true,
        sortKey: "email",
      },
      {
        key: "roles",
        label: "Rôles",
        priority: "medium",
        render: (_value, row) => (
          <div className="flex flex-wrap gap-1">
            {row.roles.map((role) => (
              <Badge key={role} variant="secondary">
                {roleLabel(role)}
              </Badge>
            ))}
          </div>
        ),
      },
      {
        key: "isActive",
        label: "Statut",
        priority: "high",
        filter: {
          values: [
            { label: "Actif", value: "true" },
            { label: "Inactif", value: "false" },
          ],
        },
        render: (_value, row) => (row.isActive ? "Actif" : "Inactif"),
      },
    ],
    [],
  );

  return (
    <ContentLayout
      title="Collaborateurs"
      description={
        listError
          ? listError
          : users
            ? `${users.meta.total} collaborateur${users.meta.total > 1 ? "s" : ""}`
            : "Recherche par nom ou email."
      }
    >
      {listError ? (
        <p className="mb-3 text-sm text-muted-foreground">
          Tant que `GET /api/v1/users` n’est pas ouvert à tous les actifs, cet
          écran reste réservé à l’administration.
        </p>
      ) : null}
      <ResponsiveTable
        columns={columns}
        data={users?.items ?? []}
        keyField="userId"
        isLoading={listQuery.isPending}
        searchPlaceholder="Nom ou email"
        onRowClick={(row) => router.push(`/directory/${row.userId}`)}
        pagination={{
          totalItems: users?.meta.total ?? 0,
          currentPage: page,
          pageSize,
          order,
          orderBy,
          onPageChange: setPage,
          onPageSizeChange: (size) => {
            setPageSize(size);
            setPage(1);
          },
          onSearchChange: (term) => {
            setQ(term);
            setPage(1);
          },
          onFilterChange: (next) => {
            setStatus(next.isActive ?? "");
            setPage(1);
          },
          onSortChange: (nextOrderBy, nextOrder) => {
            setOrderBy(nextOrderBy === "email" ? "email" : "fullName");
            setOrder(nextOrder);
            setPage(1);
          },
        }}
      />
    </ContentLayout>
  );
}
