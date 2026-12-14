"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";

import { DrawerClientForm } from "@/components/features/clients/DrawerClientForm";
import { UserChip } from "@/components/features/organization/departments/UserChip";
import { Button } from "@/components/ui/button";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { useClientList } from "@/hooks/useClients";
import { useHasPermission } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { formatClientHealthScore } from "@/lib/clients/client-format";
import type { EffectivePermissionLike } from "@/lib/permissions/effective-permission";
import { formatShortDate } from "@/lib/utils";
import type { ClientDto } from "@/types/dto/clients/clients.dto";

type ClientsClientProps = {
  permissionsSnapshot: EffectivePermissionLike[];
};

export function ClientsClient({ permissionsSnapshot }: ClientsClientProps) {
  const router = useRouter();
  const canWrite = useHasPermission("clients:write", permissionsSnapshot);
  const [createOpen, setCreateOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"createdAt" | "name">("name");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [search, setSearch] = useState("");

  const listQuery = useClientList({
    page,
    limit: pageSize,
    order,
    orderBy,
    q: search.trim().length > 0 ? search.trim() : undefined,
  });

  const clients = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("clients.loadError"))
      : listQuery.isError
        ? t("clients.loadError")
        : null;

  const columns = useMemo<TableColumn<ClientDto>[]>(
    () => [
      {
        key: "name",
        label: t("clients.column.name"),
        priority: "high",
        sortable: true,
        sortKey: "name",
      },
      {
        key: "ownerId",
        label: t("clients.column.owner"),
        priority: "high",
        render: (_value, row) => <UserChip userId={row.ownerId} />,
      },
      {
        key: "healthScore",
        label: t("clients.column.health"),
        priority: "medium",
        render: (_value, row) => (
          <span className="text-muted-foreground">
            {formatClientHealthScore(row.healthScore)}
          </span>
        ),
      },
      {
        key: "createdAt",
        label: t("clients.column.createdAt"),
        priority: "low",
        sortable: true,
        sortKey: "createdAt",
        render: (_value, row) => formatShortDate(row.createdAt, t("clients.date.unset")),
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
        data={clients?.items ?? []}
        keyField="id"
        isLoading={listQuery.isPending}
        showSearch
        searchPlaceholder={t("clients.searchPlaceholder")}
        onRowClick={(row) => router.push(`/projects/clients/${row.id}`)}
        headerActions={
          canWrite ? (
            <Button type="button" onClick={() => setCreateOpen(true)}>
              <Plus size={16} aria-hidden />
              {t("clients.new")}
            </Button>
          ) : null
        }
        pagination={{
          totalItems: clients?.meta.total ?? 0,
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
            setSearch(term);
            setPage(1);
          },
          onSortChange: (nextOrderBy, nextOrder) => {
            if (nextOrderBy === "name" || nextOrderBy === "createdAt") {
              setOrderBy(nextOrderBy);
              setOrder(nextOrder);
              setPage(1);
            }
          },
        }}
      />
      {canWrite ? (
        <DrawerClientForm
          open={createOpen}
          onOpenChange={setCreateOpen}
          onSaved={(client) => router.push(`/projects/clients/${client.id}`)}
        />
      ) : null}
    </>
  );
}