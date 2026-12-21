"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerCashoutTypeForm } from "@/components/features/settings/cashout-types/DrawerCashoutTypeForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import { useCan, useCanAccess } from "@/hooks/useCan";
import {
  useCashoutTypeDelete,
  useCashoutTypeList,
} from "@/hooks/useCashoutTypes";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { formatShortDate } from "@/lib/utils";
import type { CashoutTypeDto } from "@/types/dto/finance/cashout-types.dto";

export default function AdminCashoutTypesPage() {
  const access = useCanAccess(CATALOG_PERMISSION.financeRead);
  const canWrite = useCan(CATALOG_PERMISSION.financeWrite);
  const remove = useCashoutTypeDelete();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<CashoutTypeDto | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CashoutTypeDto | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<"name" | "code" | "createdAt">("name");
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("");

  const listQuery = useCashoutTypeList(
    {
      page,
      limit: pageSize,
      order,
      orderBy,
      q: search.trim().length > 0 ? search.trim() : undefined,
      isActive:
        activeFilter === "" ? undefined : activeFilter === "true",
    },
    access.loaded && access.allowed,
  );

  const cashoutTypes = listQuery.data?.error ? null : listQuery.data?.data;
  const denied =
    listQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    listQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const listError =
    listQuery.data?.error === true && !denied
      ? getApiErrorMessage(listQuery.data, t("cashoutTypes.loadError"))
      : listQuery.isError
        ? t("cashoutTypes.loadError")
        : null;

  const isForbidden = !access.allowed || denied;
  const isLoading = !access.loaded || (!isForbidden && listQuery.isPending);

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (activeFilter) next.isActive = activeFilter;
    return next;
  }, [activeFilter]);

  const columns: TableColumn<CashoutTypeDto>[] = [
    {
      key: "name",
      label: t("cashoutTypes.column.name"),
      priority: "high",
      sortable: true,
      sortKey: "name",
      render: (_value, row) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-sm font-medium">{row.name}</span>
          <span className="truncate font-mono text-[11px] font-normal leading-tight text-muted-foreground">
            {row.code}
          </span>
        </div>
      ),
    },
    {
      key: "description",
      label: t("cashoutTypes.column.description"),
      priority: "medium",
      render: (_value, row) =>
        row.description ?? t("cashoutTypes.descriptionUnset"),
    },
    {
      key: "isActive",
      label: t("cashoutTypes.column.status"),
      priority: "medium",
      filter: {
        values: [
          {
            label: t("cashoutTypes.status.active"),
            value: "true",
          },
          {
            label: t("cashoutTypes.status.inactive"),
            value: "false",
          },
        ],
      },
      render: (_value, row) => (
        <Badge variant={row.isActive ? "success" : "muted"}>
          {row.isActive
            ? t("cashoutTypes.status.active")
            : t("cashoutTypes.status.inactive")}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: t("cashoutTypes.column.createdAt"),
      priority: "low",
      sortable: true,
      sortKey: "createdAt",
      render: (_value, row) =>
        formatShortDate(row.createdAt, t("cashoutTypes.date.unset")),
    },
    {
      key: "actions",
      label: t("cashoutTypes.column.actions"),
      priority: "low",
      render: (_value, row) =>
        canWrite ? (
          <div
            className="flex justify-end"
            onClick={(event) => event.stopPropagation()}
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-8 text-muted-foreground"
                  aria-label={t("cashoutTypes.column.actions")}
                >
                  <MoreHorizontal size={16} aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setEditing(row)}>
                  <Pencil className="text-muted-foreground" aria-hidden />
                  {t("cashoutTypes.edit")}
                </DropdownMenuItem>
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => setDeleteTarget(row)}
                >
                  <Trash2 className="text-destructive" aria-hidden />
                  {t("cashoutTypes.delete")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null,
    },
  ];

  async function confirmDelete() {
    if (!deleteTarget) return;
    const toastId = toast.loading(t("cashoutTypes.deleting"));
    const res = await remove.mutateAsync(deleteTarget.id);
    if (res.error) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.cashoutTypes.delete"),
      });
      return;
    }
    toast.success(t("cashoutTypes.deleted"), { id: toastId });
    setDeleteTarget(null);
  }

  const headerActions = canWrite ? (
    <Button
      type="button"
      size="sm"
      aria-label={t("cashoutTypes.new")}
      className="max-md:size-9 max-md:px-0 md:h-8"
      onClick={() => setCreateOpen(true)}
    >
      <Plus size={16} aria-hidden />
      <span className="hidden md:inline">{t("cashoutTypes.new")}</span>
    </Button>
  ) : null;

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("cashoutTypes.page.title")}
        pageDescription={t("cashoutTypes.page.description")}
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
            searchPlaceholder={t("cashoutTypes.searchPlaceholder")}
            headerActions={
              canWrite ? (
                <Button
                  type="button"
                  size="sm"
                  disabled
                  aria-label={t("cashoutTypes.new")}
                  className="max-md:size-9 max-md:px-0 md:h-8"
                >
                  <Plus size={16} aria-hidden />
                  <span className="hidden md:inline">{t("cashoutTypes.new")}</span>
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
          data={cashoutTypes?.items ?? []}
          keyField="id"
          isLoading={listQuery.isPending}
          showSearch
          searchPlaceholder={t("cashoutTypes.searchPlaceholder")}
          initialSelectedFilters={columnFilterSelection}
          headerActions={headerActions}
          pagination={{
            totalItems: cashoutTypes?.meta.total ?? 0,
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
            onFilterChange: (next) => {
              setActiveFilter(next.isActive ?? "");
              setPage(1);
            },
            onSortChange: (nextOrderBy, nextOrder) => {
              if (
                nextOrderBy === "name" ||
                nextOrderBy === "code" ||
                nextOrderBy === "createdAt"
              ) {
                setOrderBy(nextOrderBy);
                setOrder(nextOrder);
                setPage(1);
              }
            },
          }}
        />
        {canWrite && createOpen ? (
          <DrawerCashoutTypeForm
            key="create"
            open
            onOpenChange={setCreateOpen}
          />
        ) : null}
        {canWrite && editing ? (
          <DrawerCashoutTypeForm
            key={editing.id}
            open
            cashoutType={editing}
            onOpenChange={(open) => {
              if (!open) setEditing(null);
            }}
          />
        ) : null}
        <ConfirmDialog
          open={deleteTarget != null}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={t("cashoutTypes.deleteTitle")}
          description={t("cashoutTypes.deleteDescription", undefined, {
            name: deleteTarget?.name ?? "",
          })}
          confirmLabel={t("cashoutTypes.deleteConfirm")}
          confirmVariant="destructive"
          pending={remove.isPending}
          onConfirm={() => void confirmDelete()}
        />
      </Guard>
    </div>
  );
}
