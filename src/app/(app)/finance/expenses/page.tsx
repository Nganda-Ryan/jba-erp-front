"use client";

import { useState } from "react";
import { Eye, Paperclip, Plus } from "lucide-react";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerExpenseDetail } from "@/components/features/finance/expenses/DrawerExpenseDetail";
import { DrawerExpenseForm } from "@/components/features/finance/expenses/DrawerExpenseForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { useExpenseList } from "@/hooks/useExpenses";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import {
  expenseKindBadgeVariant,
  expenseKindLabel,
  expenseStatusBadgeVariant,
  expenseStatusLabel,
} from "@/lib/finance/expense-labels";
import { formatPriceXaf, formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";
import {
  EXPENSE_KINDS,
  EXPENSE_STATUSES,
  type ExpenseDto,
  type ExpenseKindDto,
  type ExpenseStatusDto,
} from "@/types/dto/finance/expenses.dto";

export default function FinanceExpensesPage() {
  const session = useSessionUser();
  const permissionsLoaded = usePermissionsLoaded();
  const ready = Boolean(session?.userId) && permissionsLoaded;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<
    "createdAt" | "expenseDate" | "amount" | "label"
  >("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<ExpenseDto | null>(null);
  const [detailId, setDetailId] = useState<string | null>(null);

  const listQuery = useExpenseList(
    {
      page,
      limit: pageSize,
      order,
      orderBy,
      q: search.trim().length > 0 ? search.trim() : undefined,
      kind: (kindFilter || undefined) as ExpenseKindDto | undefined,
      status: (statusFilter || undefined) as ExpenseStatusDto | undefined,
    },
    ready,
  );

  const expenses = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("expenses.loadError"))
      : listQuery.isError
        ? t("expenses.loadError")
        : null;
  const isLoading = !ready || listQuery.isPending;

  const columns: TableColumn<ExpenseDto>[] = [
    {
      key: "expenseDate",
      label: t("expenses.column.date"),
      priority: "high",
      sortable: true,
      sortKey: "expenseDate",
      render: (_value, row) =>
        formatShortDate(row.expenseDate, t("expenses.detail.field.unset")),
    },
    {
      key: "label",
      label: t("expenses.column.label"),
      priority: "high",
      sortable: true,
      sortKey: "label",
    },
    {
      key: "cashoutTypeName",
      label: t("expenses.column.type"),
      priority: "medium",
      render: (_value, row) =>
        `${row.cashoutTypeCode} · ${row.cashoutTypeName}`,
    },
    {
      key: "kind",
      label: t("expenses.column.kind"),
      priority: "medium",
      render: (_value, row) => (
        <Badge variant={expenseKindBadgeVariant(row.kind)}>
          {expenseKindLabel(row.kind)}
        </Badge>
      ),
    },
    {
      key: "amount",
      label: t("expenses.column.amount"),
      priority: "high",
      sortable: true,
      sortKey: "amount",
      render: (_value, row) => formatPriceXaf(row.amount),
    },
    {
      key: "status",
      label: t("expenses.column.status"),
      priority: "high",
      render: (_value, row) => (
        <Badge variant={expenseStatusBadgeVariant(row.status)}>
          {expenseStatusLabel(row.status, row.kind)}
        </Badge>
      ),
    },
    {
      key: "createdByName",
      label: t("expenses.column.author"),
      priority: "medium",
      render: (_value, row) => row.createdByName ?? t("expenses.authorUnset"),
    },
    {
      key: "attachmentCount",
      label: t("expenses.column.attachments"),
      priority: "low",
      render: (_value, row) =>
        row.attachmentCount > 0 ? (
          <span className="inline-flex items-center gap-1 text-muted-foreground">
            <Paperclip size={14} aria-hidden />
            {row.attachmentCount}
          </span>
        ) : (
          <span className="text-muted-foreground">0</span>
        ),
    },
    {
      key: "actions",
      label: t("expenses.column.actions"),
      priority: "low",
      render: (_value, row) => (
        <div
          className="flex justify-end"
          onClick={(event) => event.stopPropagation()}
        >
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={t("expenses.view")}
            onClick={() => setDetailId(row.id)}
          >
            <Eye size={16} className="text-muted-foreground" aria-hidden />
          </Button>
        </div>
      ),
    },
  ];

  const headerActions = (
    <Button type="button" onClick={() => setCreateOpen(true)}>
      <Plus size={16} aria-hidden />
      {t("expenses.new")}
    </Button>
  );

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("expenses.page.title")}
        pageDescription={t("expenses.page.description")}
      />
      <Guard
        loaded={!isLoading}
        allowed
        loading={
          <ResponsiveTable
            columns={columns}
            data={[]}
            keyField="id"
            isLoading
            showSearch
            searchPlaceholder={t("expenses.searchPlaceholder")}
            headerActions={
              <Button type="button" disabled>
                <Plus size={16} aria-hidden />
                {t("expenses.new")}
              </Button>
            }
          />
        }
      >
        {listError ? (
          <p className="mb-2 text-sm text-destructive" role="alert">
            {listError}
          </p>
        ) : null}
        <ResponsiveTable
          columns={columns}
          data={expenses?.items ?? []}
          keyField="id"
          isLoading={listQuery.isPlaceholderData}
          showSearch
          searchPlaceholder={t("expenses.searchPlaceholder")}
          onRowClick={(row) => setDetailId(row.id)}
          filters={[
            {
              key: "kind",
              label: t("expenses.filter.kind"),
              allOptionLabel: t("expenses.filter.kindAll"),
              values: EXPENSE_KINDS.map((kind) => ({
                label: expenseKindLabel(kind),
                value: kind,
              })),
            },
            {
              key: "status",
              label: t("expenses.filter.status"),
              allOptionLabel: t("expenses.filter.statusAll"),
              values: EXPENSE_STATUSES.map((status) => ({
                label: t(`expenses.status.${status}`),
                value: status,
              })),
            },
          ]}
          headerActions={headerActions}
          pagination={{
            totalItems: expenses?.meta.total ?? 0,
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
              setKindFilter(next.kind ?? "");
              setStatusFilter(next.status ?? "");
              setPage(1);
            },
            onSortChange: (nextOrderBy, nextOrder) => {
              if (
                nextOrderBy === "createdAt" ||
                nextOrderBy === "expenseDate" ||
                nextOrderBy === "amount" ||
                nextOrderBy === "label"
              ) {
                setOrderBy(nextOrderBy);
                setOrder(nextOrder);
                setPage(1);
              }
            },
          }}
        />
        {createOpen ? (
          <DrawerExpenseForm
            key="create"
            open
            onOpenChange={setCreateOpen}
            onCreated={(expense) => setDetailId(expense.id)}
          />
        ) : null}
        {editing ? (
          <DrawerExpenseForm
            key={editing.id}
            open
            expense={editing}
            onOpenChange={(open) => {
              if (!open) setEditing(null);
            }}
          />
        ) : null}
        <DrawerExpenseDetail
          open={detailId != null}
          expenseId={detailId}
          onOpenChange={(open) => {
            if (!open) setDetailId(null);
          }}
          onEdit={(expense) => {
            setDetailId(null);
            setEditing(expense);
          }}
        />
      </Guard>
    </div>
  );
}
