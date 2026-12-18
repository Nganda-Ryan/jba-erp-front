"use client";

import { useState } from "react";
import { Eye, MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerClientForm } from "@/components/features/clients/DrawerClientForm";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResponsiveTable, type TableColumn } from "@/components/tables/ResponsiveTable";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCan, useCanAccess } from "@/hooks/useCan";
import { useClientDelete, useClientList } from "@/hooks/useClients";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { formatClientHealthScore } from "@/lib/clients/client-format";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatShortDate } from "@/lib/utils";
import type { ClientDto } from "@/types/dto/clients/clients.dto";

export default function ClientsPage() {
  const router = useRouter();
  const access = useCanAccess(CATALOG_PERMISSION.clientsRead);
  const canWrite = useCan(CATALOG_PERMISSION.clientsWrite);
  const remove = useClientDelete();
  const [createOpen, setCreateOpen] = useState(false);
  const [editClient, setEditClient] = useState<ClientDto | null>(null);
  const [deleteClient, setDeleteClient] = useState<ClientDto | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"createdAt" | "name">("name");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [search, setSearch] = useState("");

  const listQuery = useClientList(
    {
      page,
      limit: pageSize,
      order,
      orderBy,
      q: search.trim().length > 0 ? search.trim() : undefined,
    },
    access.loaded && access.allowed,
  );

  const clients = listQuery.data?.error ? null : listQuery.data?.data;
  const denied =
    listQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    listQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const listError =
    listQuery.data?.error === true && !denied
      ? getApiErrorMessage(listQuery.data, t("clients.loadError"))
      : listQuery.isError
        ? t("clients.loadError")
        : null;

  const isForbidden = !access.allowed || denied;
  const isLoading = !access.loaded || (!isForbidden && listQuery.isPending);

  const columns: TableColumn<ClientDto>[] = [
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
      render: (_value, row) =>
        row.ownerName ? (
          <span className="inline-flex min-w-0 items-center gap-2">
            <Avatar name={row.ownerName} size="sm" />
            <span className="truncate text-sm">{row.ownerName}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">{t("clients.ownerUnset")}</span>
        ),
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
    {
      key: "actions",
      label: t("clients.column.actions"),
      priority: "low",
      render: (_value, row) => (
        <div className="flex justify-end" onClick={(event) => event.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground"
                aria-label={t("clients.actionsMenu")}
              >
                <MoreHorizontal size={16} aria-hidden />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onSelect={() => router.push(`/projects/clients/${row.id}`)}
              >
                <Eye className="text-muted-foreground" aria-hidden />
                {t("clients.view")}
              </DropdownMenuItem>
              {canWrite ? (
                <DropdownMenuItem onSelect={() => setEditClient(row)}>
                  <Pencil className="text-muted-foreground" aria-hidden />
                  {t("clients.edit")}
                </DropdownMenuItem>
              ) : null}
              {canWrite ? (
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setDeleteClient(row)}
                >
                  <Trash2 className="text-destructive" aria-hidden />
                  {t("clients.delete")}
                </DropdownMenuItem>
              ) : null}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  async function confirmDelete() {
    if (!deleteClient) return;
    const toastId = toast.loading(t("clients.deleting"));
    const res = await remove.mutateAsync(deleteClient.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.clients.delete"),
        onDomainError: (response) => {
          if (response.code === ErrorCode.RESOURCE_IN_USE) {
            toast.error(t("errors.RES_2003"), { id: toastId });
            return true;
          }
          return false;
        },
      });
      return;
    }
    toast.success(t("clients.deleted"), { id: toastId });
    setDeleteClient(null);
  }

  const headerActions = canWrite ? (
    <Button type="button" onClick={() => setCreateOpen(true)}>
      <Plus size={16} aria-hidden />
      {t("clients.new")}
    </Button>
  ) : null;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("clients.page.title")}
        pageDescription={t("clients.page.description")}
        trailPlacement="right"
        trail={[
          { label: t("clients.breadcrumb.portfolio"), href: "/projects" },
        ]}
      />

      <Guard
        loaded={!isLoading}
        allowed={!isForbidden}
        loading={
          <ResponsiveTable
            columns={columns}
            data={[]}
            keyField="id"
            isLoading
            showSearch
            searchPlaceholder={t("clients.searchPlaceholder")}
            headerActions={
              canWrite ? (
                <Button type="button" disabled>
                  <Plus size={16} aria-hidden />
                  {t("clients.new")}
                </Button>
              ) : null
            }
          />
        }
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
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
          headerActions={headerActions}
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
        {canWrite && createOpen ? (
          <DrawerClientForm
            open
            onOpenChange={setCreateOpen}
            onSaved={(client) => router.push(`/projects/clients/${client.id}`)}
          />
        ) : null}
        {canWrite && editClient ? (
          <DrawerClientForm
            key={editClient.id}
            open
            client={editClient}
            onOpenChange={(open) => {
              if (!open) setEditClient(null);
            }}
          />
        ) : null}
        <ConfirmDialog
          open={deleteClient != null}
          onOpenChange={(open) => {
            if (!open) setDeleteClient(null);
          }}
          title={t("clients.deleteTitle")}
          description={t("clients.deleteDescription")}
          confirmLabel={t("clients.deleteConfirm")}
          confirmVariant="destructive"
          pending={remove.isPending}
          onConfirm={confirmDelete}
        />
      </Guard>
    </div>
  );
}
