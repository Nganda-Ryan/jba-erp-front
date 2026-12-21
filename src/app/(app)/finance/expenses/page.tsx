"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DrawerExpenseDocumentForm } from "@/components/features/finance/expenses/DrawerExpenseDocumentForm";
import { DrawerExpenseDocumentTitle } from "@/components/features/finance/expenses/DrawerExpenseDocumentTitle";
import { ExpenseDocumentActionsMenu } from "@/components/features/finance/expenses/ExpenseDocumentActionsMenu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  ResponsiveTable,
  type TableColumn,
} from "@/components/tables/ResponsiveTable";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useExpenseDocumentDelete,
  useExpenseDocumentDisburse,
  useExpenseDocumentList,
  useExpenseDocumentRecall,
  useExpenseDocumentSettle,
  useExpenseDocumentSubmit,
  useExpenseSettlementSubmit,
} from "@/hooks/useExpenses";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { expenseTransitionFallback } from "@/lib/finance/expense-transition-error";
import {
  expenseDocumentKindLabel,
  expenseDocumentStatusLabel,
  expenseKindBadgeVariant,
  expenseStatusBadgeVariant,
} from "@/lib/finance/expense-labels";
import { formatPriceXaf, formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";
import type { ApiResponse } from "@/types/api-response";
import {
  EXPENSE_DOCUMENT_STATUSES,
  EXPENSE_KINDS,
  type ExpenseDocumentDto,
  type ExpenseDocumentStatusDto,
  type ExpenseKindDto,
} from "@/types/dto/finance/expenses.dto";

type ConfirmKind =
  | "submit"
  | "recall"
  | "disburse"
  | "submitSettlement"
  | "settle"
  | "delete";

export default function FinanceExpensesPage() {
  const router = useRouter();
  const session = useSessionUser();
  const permissionsLoaded = usePermissionsLoaded();
  const ready = Boolean(session?.userId) && permissionsLoaded;

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [orderBy, setOrderBy] = useState<
    "createdAt" | "title" | "reference" | "quotedTotal"
  >("createdAt");
  const [order, setOrder] = useState<"ASC" | "DESC">("DESC");
  const [search, setSearch] = useState("");
  const [kindFilter, setKindFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [createOpen, setCreateOpen] = useState(false);
  const [titleTarget, setTitleTarget] = useState<ExpenseDocumentDto | null>(null);
  const [actionTarget, setActionTarget] = useState<ExpenseDocumentDto | null>(
    null,
  );
  const [confirmKind, setConfirmKind] = useState<ConfirmKind | null>(null);

  const listQuery = useExpenseDocumentList(
    {
      page,
      limit: pageSize,
      order,
      orderBy,
      q: search.trim().length > 0 ? search.trim() : undefined,
      kind: (kindFilter || undefined) as ExpenseKindDto | undefined,
      status: (statusFilter || undefined) as ExpenseDocumentStatusDto | undefined,
    },
    ready,
  );

  const submit = useExpenseDocumentSubmit();
  const recall = useExpenseDocumentRecall();
  const disburse = useExpenseDocumentDisburse();
  const submitSettlement = useExpenseSettlementSubmit();
  const settle = useExpenseDocumentSettle();
  const removeDocument = useExpenseDocumentDelete();

  const documents = listQuery.data?.error ? null : listQuery.data?.data;
  const listError =
    listQuery.data?.error === true
      ? getApiErrorMessage(listQuery.data, t("expenses.loadError"))
      : listQuery.isError
        ? t("expenses.loadError")
        : null;
  const isLoading = !ready || listQuery.isPending;
  const pending =
    submit.isPending ||
    recall.isPending ||
    disburse.isPending ||
    submitSettlement.isPending ||
    settle.isPending ||
    removeDocument.isPending;

  const columnFilterSelection = useMemo(() => {
    const next: Record<string, string> = {};
    if (kindFilter) next.kind = kindFilter;
    if (statusFilter) next.status = statusFilter;
    return next;
  }, [kindFilter, statusFilter]);

  function openConfirm(row: ExpenseDocumentDto, kind: ConfirmKind) {
    setActionTarget(row);
    setConfirmKind(kind);
  }

  async function runTransition(
    action: () => Promise<ApiResponse<unknown>>,
    loadingKey: string,
    successKey: string,
  ) {
    const toastId = toast.loading(t(loadingKey));
    const res = await action();
    if (res.error || !res.data) {
      applyApiMutationError({
        res,
        toastId,
        fallbackMessage: t("errors.expenses.transition"),
        onDomainError: (errorRes) => {
          const message = expenseTransitionFallback(errorRes);
          if (message === t("errors.expenses.transition")) return false;
          toast.error(message, { id: toastId });
          return true;
        },
      });
      return;
    }
    toast.success(t(successKey), { id: toastId });
    setConfirmKind(null);
    setActionTarget(null);
  }

  async function confirmAction() {
    if (!actionTarget || !confirmKind) return;
    if (confirmKind === "submit") {
      await runTransition(
        () => submit.mutateAsync(actionTarget.id),
        "expenses.toast.submitting",
        "expenses.toast.submitted",
      );
      return;
    }
    if (confirmKind === "recall") {
      await runTransition(
        () => recall.mutateAsync(actionTarget.id),
        "expenses.toast.recalling",
        "expenses.toast.recalled",
      );
      return;
    }
    if (confirmKind === "disburse") {
      await runTransition(
        () => disburse.mutateAsync(actionTarget.id),
        "expenses.toast.disbursing",
        "expenses.toast.disbursed",
      );
      return;
    }
    if (confirmKind === "submitSettlement") {
      await runTransition(
        () => submitSettlement.mutateAsync(actionTarget.id),
        "expenses.toast.settlementSubmitting",
        "expenses.toast.settlementSubmitted",
      );
      return;
    }
    if (confirmKind === "settle") {
      await runTransition(
        () => settle.mutateAsync(actionTarget.id),
        "expenses.toast.settling",
        "expenses.toast.settled",
      );
      return;
    }
    if (confirmKind === "delete") {
      await runTransition(
        () => removeDocument.mutateAsync(actionTarget.id),
        "expenses.toast.deleting",
        "expenses.toast.deleted",
      );
    }
  }

  const columns: TableColumn<ExpenseDocumentDto>[] = [
    {
      key: "title",
      label: t("expenses.column.document"),
      priority: "high",
      sortable: true,
      sortKey: "title",
      filter: {
        values: EXPENSE_KINDS.map((kind) => ({
          label: expenseDocumentKindLabel(kind),
          value: kind,
        })),
      },
      filterKey: "kind",
      render: (_value, row) => (
        <div className="flex min-w-0 flex-col gap-1">
          <span className="truncate font-medium">{row.title}</span>
          <div className="flex min-w-0 items-center gap-1.5">
            <Badge
              variant={expenseKindBadgeVariant(row.kind)}
              className="w-fit max-w-full truncate font-normal"
            >
              {expenseDocumentKindLabel(row.kind)}
            </Badge>
            <span className="truncate text-muted-foreground">
              {row.reference}
            </span>
          </div>
        </div>
      ),
    },
    {
      key: "createdAt",
      label: t("expenses.column.dateAuthor"),
      priority: "high",
      sortable: true,
      sortKey: "createdAt",
      render: (_value, row) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span>{formatShortDate(row.createdAt, t("expenses.detail.field.unset"))}</span>
          <span className="truncate text-muted-foreground">
            {row.createdByName ?? t("expenses.authorUnset")}
          </span>
        </div>
      ),
    },
    {
      key: "quotedTotal",
      label: t("expenses.column.amount"),
      priority: "high",
      sortable: true,
      sortKey: "quotedTotal",
      render: (_value, row) => (
        <span className="block w-full text-right tabular-nums">
          {formatPriceXaf(row.quotedTotal)}
        </span>
      ),
    },
    {
      key: "lineCount",
      label: t("expenses.column.lines"),
      priority: "medium",
      render: (_value, row) =>
        t("expenses.linesCount", undefined, { count: String(row.lineCount) }),
    },
    {
      key: "status",
      label: t("expenses.column.status"),
      priority: "high",
      filter: {
        values: EXPENSE_DOCUMENT_STATUSES.map((status) => ({
          label: t(`expenses.status.${status}`),
          value: status,
        })),
      },
      render: (_value, row) => (
        <Badge variant={expenseStatusBadgeVariant(row.status)}>
          {expenseDocumentStatusLabel(row.status, row.kind)}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: t("expenses.column.actions"),
      priority: "high",
      render: (_value, row) => (
        <ExpenseDocumentActionsMenu
          document={row}
          onView={() => router.push(`/finance/expenses/${row.id}`)}
          onEditTitle={() => setTitleTarget(row)}
          onSubmit={() => openConfirm(row, "submit")}
          onRecall={() => openConfirm(row, "recall")}
          onDisburse={() => openConfirm(row, "disburse")}
          onSubmitSettlement={() => openConfirm(row, "submitSettlement")}
          onSettle={() => openConfirm(row, "settle")}
          onDelete={() => openConfirm(row, "delete")}
        />
      ),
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

  const confirmCopy = (() => {
    if (confirmKind === "submit") {
      return {
        title: t("expenses.confirm.submitTitle"),
        description: t("expenses.confirm.submitDescription"),
        confirmLabel: t("expenses.detail.submit"),
        confirmVariant: "default" as const,
      };
    }
    if (confirmKind === "recall") {
      return {
        title: t("expenses.confirm.recallTitle"),
        description: t("expenses.confirm.recallDescription"),
        confirmLabel: t("expenses.detail.recall"),
        confirmVariant: "default" as const,
      };
    }
    if (confirmKind === "disburse") {
      return {
        title: t("expenses.confirm.disburseTitle"),
        description: t("expenses.confirm.disburseDescription"),
        confirmLabel: t("expenses.detail.disburse"),
        confirmVariant: "default" as const,
      };
    }
    if (confirmKind === "submitSettlement") {
      return {
        title: t("expenses.confirm.submitSettlementTitle"),
        description: t("expenses.confirm.submitSettlementDescription"),
        confirmLabel: t("expenses.detail.submitSettlement"),
        confirmVariant: "default" as const,
      };
    }
    if (confirmKind === "settle") {
      return {
        title: t("expenses.confirm.settleTitle"),
        description: t("expenses.confirm.settleDescription"),
        confirmLabel: t("expenses.detail.settle"),
        confirmVariant: "default" as const,
      };
    }
    return {
      title: t("expenses.confirm.deleteTitle"),
      description: t("expenses.confirm.deleteDescription", undefined, {
        title: actionTarget?.title ?? "",
      }),
      confirmLabel: t("expenses.detail.delete"),
      confirmVariant: "destructive" as const,
    };
  })();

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
          data={documents?.items ?? []}
          keyField="id"
          isLoading={listQuery.isPlaceholderData}
          showSearch
          searchPlaceholder={t("expenses.searchPlaceholder")}
          onRowClick={(row) => router.push(`/finance/expenses/${row.id}`)}
          initialSelectedFilters={columnFilterSelection}
          headerActions={headerActions}
          pagination={{
            totalItems: documents?.meta.total ?? 0,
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
                nextOrderBy === "title" ||
                nextOrderBy === "reference" ||
                nextOrderBy === "quotedTotal"
              ) {
                setOrderBy(nextOrderBy);
                setOrder(nextOrder);
                setPage(1);
              }
            },
          }}
        />
      </Guard>
      {createOpen ? (
        <DrawerExpenseDocumentForm
          open={createOpen}
          onOpenChange={setCreateOpen}
        />
      ) : null}
      {titleTarget ? (
        <DrawerExpenseDocumentTitle
          open
          documentId={titleTarget.id}
          title={titleTarget.title}
          onOpenChange={(open) => {
            if (!open) setTitleTarget(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={confirmKind != null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmKind(null);
            setActionTarget(null);
          }
        }}
        title={confirmCopy.title}
        description={confirmCopy.description}
        confirmLabel={confirmCopy.confirmLabel}
        confirmVariant={confirmCopy.confirmVariant}
        pending={pending}
        onConfirm={() => void confirmAction()}
      />
    </div>
  );
}
