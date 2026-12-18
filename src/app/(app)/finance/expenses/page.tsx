"use client";

import { useMemo, useState } from "react";
import {
  Banknote,
  CircleCheck,
  Eye,
  MoreHorizontal,
  Pencil,
  Plus,
  Send,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerExpenseDetail } from "@/components/features/finance/expenses/DrawerExpenseDetail";
import { DrawerExpenseForm } from "@/components/features/finance/expenses/DrawerExpenseForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useExpenseAccept,
  useExpenseComplete,
  useExpenseDelete,
  useExpenseDisburse,
  useExpenseList,
  useExpenseSubmit,
} from "@/hooks/useExpenses";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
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

type ExpenseConfirmKind = "submit" | "disburse" | "complete" | "accept" | "delete";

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
  const [confirmAction, setConfirmAction] = useState<{
    expense: ExpenseDto;
    kind: ExpenseConfirmKind;
  } | null>(null);

  const submit = useExpenseSubmit();
  const disburse = useExpenseDisburse();
  const complete = useExpenseComplete();
  const accept = useExpenseAccept();
  const remove = useExpenseDelete();
  const workflowPending =
    submit.isPending ||
    disburse.isPending ||
    complete.isPending ||
    accept.isPending ||
    remove.isPending;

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

  async function runExpenseAction() {
    if (!confirmAction) return;
    const { expense, kind } = confirmAction;
    if (kind === "delete") {
      const toastId = toast.loading(t("expenses.toast.deleting"));
      const res = await remove.mutateAsync(expense.id);
      if (res.error) {
        applyApiMutationError({
          res,
          toastId,
          fallbackMessage: t("errors.expenses.delete"),
        });
        return;
      }
      toast.success(t("expenses.toast.deleted"), { id: toastId });
      setConfirmAction(null);
      if (detailId === expense.id) setDetailId(null);
      return;
    }

    const config = {
      submit: {
        run: () => submit.mutateAsync(expense.id),
        loading: t("expenses.toast.submitting"),
        success: t("expenses.toast.submitted"),
      },
      disburse: {
        run: () => disburse.mutateAsync(expense.id),
        loading: t("expenses.toast.disbursing"),
        success: t("expenses.toast.disbursed"),
      },
      complete: {
        run: () => complete.mutateAsync(expense.id),
        loading: t("expenses.toast.completing"),
        success: t("expenses.toast.completed"),
      },
      accept: {
        run: () => accept.mutateAsync(expense.id),
        loading: t("expenses.toast.accepting"),
        success: t("expenses.toast.accepted"),
      },
    }[kind];

    const toastId = toast.loading(config.loading);
    const res = await config.run();
    if (res.error) {
      const details = res.details as { reason?: string } | undefined;
      if (res.code === ErrorCode.RESOURCE_STATE_CONFLICT) {
        toast.error(
          details?.reason === "PROOF_REQUIRED"
            ? t("errors.expenses.proofRequired")
            : t("errors.expenses.transition"),
          { id: toastId },
        );
      } else {
        applyApiMutationError({
          res,
          toastId,
          fallbackMessage: t("errors.expenses.transition"),
        });
      }
      return;
    }
    toast.success(config.success, { id: toastId });
    setConfirmAction(null);
  }

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (kindFilter) next.kind = kindFilter;
    if (statusFilter) next.status = statusFilter;
    return next;
  }, [kindFilter, statusFilter]);

  const columns: TableColumn<ExpenseDto>[] = [
    {
      key: "label",
      label: t("expenses.column.expense"),
      priority: "high",
      sortable: true,
      sortKey: "label",
      filter: {
        values: EXPENSE_KINDS.map((kind) => ({
          label: expenseKindLabel(kind),
          value: kind,
        })),
      },
      filterKey: "kind",
      render: (_value, row) => (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate font-medium">{row.label}</span>
          <Badge
            variant="secondary"
            className="w-fit max-w-full truncate font-normal"
          >
            <span className="truncate">
            {expenseKindLabel(row.kind)} : {row.cashoutTypeCode}
            </span>
          </Badge>
        </div>
      ),
    },
    {
      key: "expenseDate",
      label: t("expenses.column.dateAuthor"),
      priority: "high",
      sortable: true,
      sortKey: "expenseDate",
      render: (_value, row) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span>{formatShortDate(row.expenseDate, t("expenses.detail.field.unset"))}</span>
          <span className="truncate text-xs text-muted-foreground">
            {row.createdByName ?? t("expenses.authorUnset")}
          </span>
        </div>
      ),
    },
    {
      key: "amount",
      label: t("expenses.column.amount"),
      priority: "high",
      sortable: true,
      sortKey: "amount",
      render: (_value, row) => (
        <span className="block w-full text-right tabular-nums">
          {formatPriceXaf(row.amount)}
        </span>
      ),
    },
    {
      key: "status",
      label: t("expenses.column.status"),
      priority: "high",
      filter: {
        values: EXPENSE_STATUSES.map((status) => ({
          label: t(`expenses.status.${status}`),
          value: status,
        })),
      },
      render: (_value, row) => (
        <Badge variant={expenseStatusBadgeVariant(row.status)}>
          {expenseStatusLabel(row.status, row.kind)}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: t("expenses.column.actions"),
      priority: "low",
      render: (_value, row) => {
        const { abilities } = row;
        const hasWorkflow =
          abilities.canSubmit ||
          abilities.canDisburse ||
          abilities.canComplete ||
          abilities.canAccept;
        const completeBlocked =
          abilities.canComplete && row.attachmentCount === 0;

        return (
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
                  aria-label={t("expenses.column.actions")}
                >
                  <MoreHorizontal size={16} aria-hidden />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onSelect={() => setDetailId(row.id)}>
                  <Eye className="text-muted-foreground" aria-hidden />
                  {t("expenses.view")}
                </DropdownMenuItem>
                {abilities.canEdit ? (
                  <DropdownMenuItem onSelect={() => setEditing(row)}>
                    <Pencil className="text-muted-foreground" aria-hidden />
                    {t("expenses.detail.edit")}
                  </DropdownMenuItem>
                ) : null}
                {hasWorkflow ? <DropdownMenuSeparator /> : null}
                {abilities.canSubmit ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      setConfirmAction({ expense: row, kind: "submit" })
                    }
                  >
                    <Send className="text-muted-foreground" aria-hidden />
                    {t("expenses.detail.submit")}
                  </DropdownMenuItem>
                ) : null}
                {abilities.canDisburse ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      setConfirmAction({ expense: row, kind: "disburse" })
                    }
                  >
                    <Banknote className="text-muted-foreground" aria-hidden />
                    {t("expenses.detail.disburse")}
                  </DropdownMenuItem>
                ) : null}
                {abilities.canComplete ? (
                  <DropdownMenuItem
                    disabled={completeBlocked}
                    onSelect={() =>
                      setConfirmAction({ expense: row, kind: "complete" })
                    }
                  >
                    <CircleCheck className="text-muted-foreground" aria-hidden />
                    {t("expenses.detail.complete")}
                  </DropdownMenuItem>
                ) : null}
                {abilities.canAccept ? (
                  <DropdownMenuItem
                    onSelect={() =>
                      setConfirmAction({ expense: row, kind: "accept" })
                    }
                  >
                    <CircleCheck className="text-muted-foreground" aria-hidden />
                    {t("expenses.detail.accept")}
                  </DropdownMenuItem>
                ) : null}
                {abilities.canDelete ? (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onSelect={() =>
                        setConfirmAction({ expense: row, kind: "delete" })
                      }
                    >
                      <Trash2 className="text-destructive" aria-hidden />
                      {t("expenses.detail.delete")}
                    </DropdownMenuItem>
                  </>
                ) : null}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  const headerActions = (
    <Button
      type="button"
      size="sm"
      aria-label={t("expenses.new")}
      className="max-md:size-9 max-md:px-0 md:h-8"
      onClick={() => setCreateOpen(true)}
    >
      <Plus size={16} aria-hidden />
      <span className="hidden md:inline">{t("expenses.new")}</span>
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
              <Button
                type="button"
                size="sm"
                disabled
                aria-label={t("expenses.new")}
                className="max-md:size-9 max-md:px-0 md:h-8"
              >
                <Plus size={16} aria-hidden />
                <span className="hidden md:inline">{t("expenses.new")}</span>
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
          initialSelectedFilters={columnFilterSelection}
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
        />
        <ConfirmDialog
          open={confirmAction != null}
          onOpenChange={(open) => {
            if (!open) setConfirmAction(null);
          }}
          title={
            confirmAction
              ? {
                  submit: t("expenses.confirm.submitTitle"),
                  disburse: t("expenses.confirm.disburseTitle"),
                  complete: t("expenses.confirm.completeTitle"),
                  accept: t("expenses.confirm.acceptTitle"),
                  delete: t("expenses.confirm.deleteTitle"),
                }[confirmAction.kind]
              : ""
          }
          description={
            confirmAction
              ? confirmAction.kind === "delete"
                ? t("expenses.confirm.deleteDescription", undefined, {
                    label: confirmAction.expense.label,
                  })
                : {
                    submit: t("expenses.confirm.submitDescription"),
                    disburse: t("expenses.confirm.disburseDescription"),
                    complete: t("expenses.confirm.completeDescription"),
                    accept: t("expenses.confirm.acceptDescription"),
                  }[confirmAction.kind]
              : undefined
          }
          confirmLabel={
            confirmAction
              ? {
                  submit: t("expenses.detail.submit"),
                  disburse: t("expenses.detail.disburse"),
                  complete: t("expenses.detail.complete"),
                  accept: t("expenses.detail.accept"),
                  delete: t("expenses.detail.delete"),
                }[confirmAction.kind]
              : ""
          }
          confirmVariant={
            confirmAction?.kind === "delete" ? "destructive" : "default"
          }
          pending={workflowPending}
          onConfirm={() => void runExpenseAction()}
        />
      </Guard>
    </div>
  );
}
