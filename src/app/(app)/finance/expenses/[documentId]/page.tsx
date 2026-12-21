"use client";

import { useState } from "react";
import { FileText, Plus } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DetailCard } from "@/components/cards/detail-ui";
import { DrawerExpenseDocumentTitle } from "@/components/features/finance/expenses/DrawerExpenseDocumentTitle";
import { DrawerExpenseLineForm } from "@/components/features/finance/expenses/DrawerExpenseLineForm";
import { DrawerExpenseReturn } from "@/components/features/finance/expenses/DrawerExpenseReturn";
import { ExpenseAttachmentsSection } from "@/components/features/finance/expenses/ExpenseAttachmentsSection";
import { ExpenseDocumentActionsMenu } from "@/components/features/finance/expenses/ExpenseDocumentActionsMenu";
import { ExpenseLineActionsMenu } from "@/components/features/finance/expenses/ExpenseLineActionsMenu";
import { CompactResponsiveTable } from "@/components/tables/CompactResponsiveTable";
import type { TableColumn } from "@/components/tables/ResponsiveTable";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useExpenseDocument,
  useExpenseDocumentDelete,
  useExpenseDocumentDisburse,
  useExpenseDocumentRecall,
  useExpenseDocumentSettle,
  useExpenseDocumentSubmit,
  useExpenseLineAccept,
  useExpenseLineDelete,
  useExpenseSettlementSubmit,
} from "@/hooks/useExpenses";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { expenseTransitionFallback } from "@/lib/finance/expense-transition-error";
import {
  expenseDocumentKindLabel,
  expenseDocumentStatusLabel,
  expenseLineStatusLabel,
  expenseStatusBadgeVariant,
} from "@/lib/finance/expense-labels";
import { ATTACHMENT_ENTITY_TYPE_EXPENSE_DOCUMENT } from "@/lib/storage/attachment-entity-types";
import { formatPriceXaf, formatShortDate } from "@/lib/utils";
import { useSessionUser } from "@/store/sessionUserStore";
import type { ApiResponse } from "@/types/api-response";
import type {
  ExpenseDocumentDetailDto,
  ExpenseDto,
} from "@/types/dto/finance/expenses.dto";

type ConfirmKind =
  | "submit"
  | "recall"
  | "disburse"
  | "submitSettlement"
  | "settle"
  | "delete"
  | "deleteLine"
  | "acceptLine";

function ExpenseDocumentSkeleton({
  columns,
}: {
  columns: TableColumn<ExpenseDto>[];
}) {
  return (
    <CompactResponsiveTable
      columns={columns}
      data={[]}
      keyField="id"
      isLoading
    />
  );
}

function settlementDeltaLabel(document: ExpenseDocumentDetailDto): string {
  const delta =
    document.settlementDelta ??
    (document.disbursedAmount == null
      ? null
      : document.actualTotal - document.disbursedAmount);
  if (delta == null) return t("expenses.detail.field.unset");
  if (delta < 0) {
    return t("expenses.detail.deltaRemainder", undefined, {
      amount: formatPriceXaf(Math.abs(delta)),
    });
  }
  if (delta > 0) {
    return t("expenses.detail.deltaExtra", undefined, {
      amount: formatPriceXaf(delta),
    });
  }
  return t("expenses.detail.deltaEven");
}

export default function ExpenseDocumentPage() {
  const params = useParams<{ documentId: string }>();
  const router = useRouter();
  const session = useSessionUser();
  const permissionsLoaded = usePermissionsLoaded();
  const documentId = typeof params.documentId === "string" ? params.documentId : "";
  const ready = Boolean(session?.userId) && permissionsLoaded && Boolean(documentId);

  const documentQuery = useExpenseDocument(documentId, ready);
  const document = documentQuery.data?.error ? null : (documentQuery.data?.data ?? null);
  const denied =
    documentQuery.data?.code === ErrorCode.RESOURCE_FORBIDDEN ||
    documentQuery.data?.code === ErrorCode.PERMISSION_DENIED;
  const missing = documentQuery.data?.code === ErrorCode.RESOURCE_NOT_FOUND;
  const loadError =
    documentQuery.data?.error === true && !denied && !missing
      ? getApiErrorMessage(documentQuery.data, t("expenses.detail.loadError"))
      : documentQuery.isError
        ? t("expenses.detail.loadError")
        : null;

  const submit = useExpenseDocumentSubmit();
  const recall = useExpenseDocumentRecall();
  const disburse = useExpenseDocumentDisburse();
  const submitSettlement = useExpenseSettlementSubmit();
  const settle = useExpenseDocumentSettle();
  const removeDocument = useExpenseDocumentDelete();
  const removeLine = useExpenseLineDelete();
  const acceptLine = useExpenseLineAccept();

  const [titleOpen, setTitleOpen] = useState(false);
  const [lineOpen, setLineOpen] = useState(false);
  const [editingLine, setEditingLine] = useState<ExpenseDto | null>(null);
  const [returnLineId, setReturnLineId] = useState<string | null>(null);
  const [confirmKind, setConfirmKind] = useState<ConfirmKind | null>(null);
  const [lineTarget, setLineTarget] = useState<ExpenseDto | null>(null);

  const isLoading = !ready || documentQuery.isPending;
  const pending =
    submit.isPending ||
    recall.isPending ||
    disburse.isPending ||
    submitSettlement.isPending ||
    settle.isPending ||
    removeDocument.isPending ||
    removeLine.isPending ||
    acceptLine.isPending;

  const showActual = Boolean(document?.disbursedAt) || document?.kind === "ALREADY_PAID";
  const showSettlement =
    document?.kind === "TO_PAY" &&
    (Boolean(document.disbursedAt) ||
      document.status === "COMPLETED" ||
      document.status === "ACCEPTED");
  const showDocumentProof =
    document?.kind === "TO_PAY" &&
    (document.status === "COMPLETED" ||
      document.status === "ACCEPTED" ||
      document.abilities.canManageAttachments);

  async function runTransition(
    kind: ConfirmKind,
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
    setLineTarget(null);
    if (kind === "delete") router.push("/finance/expenses");
  }

  async function confirmAction() {
    if (!document || !confirmKind) return;
    if (confirmKind === "submit") {
      const settlement = Boolean(document.disbursedAt);
      await runTransition(
        "submit",
        () =>
          settlement
            ? submitSettlement.mutateAsync(document.id)
            : submit.mutateAsync(document.id),
        settlement
          ? "expenses.toast.settlementSubmitting"
          : "expenses.toast.submitting",
        settlement
          ? "expenses.toast.settlementSubmitted"
          : "expenses.toast.submitted",
      );
      return;
    }
    if (confirmKind === "recall") {
      await runTransition(
        "recall",
        () => recall.mutateAsync(document.id),
        "expenses.toast.recalling",
        "expenses.toast.recalled",
      );
      return;
    }
    if (confirmKind === "disburse") {
      await runTransition(
        "disburse",
        () => disburse.mutateAsync(document.id),
        "expenses.toast.disbursing",
        "expenses.toast.disbursed",
      );
      return;
    }
    if (confirmKind === "submitSettlement") {
      await runTransition(
        "submitSettlement",
        () => submitSettlement.mutateAsync(document.id),
        "expenses.toast.settlementSubmitting",
        "expenses.toast.settlementSubmitted",
      );
      return;
    }
    if (confirmKind === "settle") {
      await runTransition(
        "settle",
        () => settle.mutateAsync(document.id),
        "expenses.toast.settling",
        "expenses.toast.settled",
      );
      return;
    }
    if (confirmKind === "delete") {
      await runTransition(
        "delete",
        () => removeDocument.mutateAsync(document.id),
        "expenses.toast.deleting",
        "expenses.toast.deleted",
      );
      return;
    }
    if (confirmKind === "deleteLine" && lineTarget) {
      await runTransition(
        "deleteLine",
        () => removeLine.mutateAsync(lineTarget.id),
        "expenses.toast.deleting",
        "expenses.toast.lineDeleted",
      );
      return;
    }
    if (confirmKind === "acceptLine" && lineTarget) {
      await runTransition(
        "acceptLine",
        () => acceptLine.mutateAsync(lineTarget.id),
        "expenses.toast.lineAccepting",
        "expenses.toast.lineAccepted",
      );
    }
  }

  const lineColumns: TableColumn<ExpenseDto>[] = [
    {
      key: "label",
      label: t("expenses.column.expense"),
      priority: "high",
      render: (_value, row) => (
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate font-medium">{row.label}</span>
          <span className="truncate text-muted-foreground text-xs">
            {row.cashoutTypeName}
          </span>
        </div>
      ),
    },
    {
      key: "expenseDate",
      label: t("expenses.form.expenseDate"),
      priority: "medium",
      render: (_value, row) =>
        formatShortDate(row.expenseDate, t("expenses.detail.field.unset")),
    },
    {
      key: "quotedAmount",
      label: t("expenses.column.quoted"),
      priority: "high",
      render: (_value, row) => (
        <span className="block w-full text-right tabular-nums">
          {formatPriceXaf(row.quotedAmount)}
        </span>
      ),
    },
    ...(showActual
      ? [
          {
            key: "actualAmount",
            label: t("expenses.column.actual"),
            priority: "high" as const,
            render: (_value: unknown, row: ExpenseDto) => (
              <span className="block w-full text-right tabular-nums">
                {row.actualAmount == null
                  ? t("expenses.detail.field.unset")
                  : formatPriceXaf(row.actualAmount)}
              </span>
            ),
          },
        ]
      : []),
    {
      key: "status",
      label: t("expenses.column.status"),
      priority: "high",
      render: (_value, row) => (
        <Badge variant={expenseStatusBadgeVariant(row.status)}>
          {expenseLineStatusLabel(row.status)}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: t("expenses.column.actions"),
      priority: "high",
      render: (_value, row) => (
        <ExpenseLineActionsMenu
          line={row}
          onEdit={() => {
            setEditingLine(row);
            setLineOpen(true);
          }}
          onAccept={() => {
            setLineTarget(row);
            setConfirmKind("acceptLine");
          }}
          onReturn={() => setReturnLineId(row.id)}
          onDelete={() => {
            setLineTarget(row);
            setConfirmKind("deleteLine");
          }}
        />
      ),
    },
  ];

  const confirmCopy = (() => {
    if (confirmKind === "submit" && document?.disbursedAt) {
      return {
        title: t("expenses.confirm.submitSettlementTitle"),
        description: t("expenses.confirm.submitSettlementDescription"),
        confirmLabel: t("expenses.detail.submitSettlement"),
        confirmVariant: "default" as const,
      };
    }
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
    if (confirmKind === "delete") {
      return {
        title: t("expenses.confirm.deleteTitle"),
        description: t("expenses.confirm.deleteDescription", undefined, {
          title: document?.title ?? "",
        }),
        confirmLabel: t("expenses.detail.delete"),
        confirmVariant: "destructive" as const,
      };
    }
    if (confirmKind === "deleteLine") {
      return {
        title: t("expenses.confirm.deleteLineTitle"),
        description: t("expenses.confirm.deleteLineDescription", undefined, {
          label: lineTarget?.label ?? "",
        }),
        confirmLabel: t("expenses.detail.delete"),
        confirmVariant: "destructive" as const,
      };
    }
    return {
      title: t("expenses.confirm.acceptLineTitle"),
      description: t("expenses.confirm.acceptLineDescription"),
      confirmLabel: t("expenses.detail.acceptLine"),
      confirmVariant: "default" as const,
    };
  })();

  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={document?.title ?? t("expenses.page.title")}
        pageDescription={
          document
            ? [
                expenseDocumentKindLabel(document.kind),
                document.reference,
                expenseDocumentStatusLabel(document.status, document.kind),
                showSettlement ? settlementDeltaLabel(document) : null,
              ]
                .filter(Boolean)
                .join(" · ")
            : t("expenses.detail.pageDescription")
        }
        titleLoading={isLoading}
        trailPlacement="top"
        trail={[{ label: t("expenses.page.title"), href: "/finance/expenses" }]}
        // onBack={() => router.push("/finance/expenses")}
        actions={
          document ? (
            <ExpenseDocumentActionsMenu
              document={document}
              variant="header"
              onEditTitle={() => setTitleOpen(true)}
              onSubmit={() => setConfirmKind("submit")}
              onRecall={() => setConfirmKind("recall")}
              onDisburse={() => setConfirmKind("disburse")}
              onSubmitSettlement={() => setConfirmKind("submitSettlement")}
              onSettle={() => setConfirmKind("settle")}
              onDelete={() => setConfirmKind("delete")}
            />
          ) : null
        }
      />

      <Guard
        loaded={!isLoading}
        allowed={!denied}
        loading={<ExpenseDocumentSkeleton columns={lineColumns} />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {loadError || missing || !document ? (
          <p className="text-sm text-destructive" role="alert">
            {missing
              ? t("expenses.detail.notFound")
              : (loadError ?? t("expenses.detail.loadError"))}
          </p>
        ) : (
          <div className="space-y-4">
            <CompactResponsiveTable
              columns={lineColumns}
              data={document.expenses}
              keyField="id"
              headerActions={
                document.abilities.canAddLine ? (
                  <Button
                    type="button"
                    size="sm"
                    aria-label={t("expenses.detail.addLine")}
                    className="max-md:size-9 max-md:px-0 md:h-8"
                    onClick={() => {
                      setEditingLine(null);
                      setLineOpen(true);
                    }}
                  >
                    <Plus size={16} aria-hidden />
                    <span className="hidden md:inline">
                      {t("expenses.detail.addLine")}
                    </span>
                  </Button>
                ) : null
              }
              expandedRowRender={(row) => (
                <div className="space-y-3 px-1 py-2">
                  {row.description ? (
                    <p className="text-sm text-muted-foreground">
                      {t("expenses.detail.description")} : {row.description}
                    </p>
                  ) : null}
                  {row.returnReason ? (
                    <p className="text-sm text-muted-foreground">
                      {t("expenses.detail.returnReason")} : {row.returnReason}
                    </p>
                  ) : null}
                  <ExpenseAttachmentsSection
                    expenseId={row.id}
                    canManage={row.abilities.canManageAttachments}
                  />
                </div>
              )}
            />

            {showDocumentProof ? (
              <DetailCard
                title={t("expenses.detail.documentAttachmentsTitle")}
                icon={FileText}
                contentLayout="list"
              >
                <ExpenseAttachmentsSection
                  expenseId={document.id}
                  canManage={document.abilities.canManageAttachments}
                  entityType={ATTACHMENT_ENTITY_TYPE_EXPENSE_DOCUMENT}
                />
              </DetailCard>
            ) : null}
          </div>
        )}
      </Guard>

      {document && titleOpen ? (
        <DrawerExpenseDocumentTitle
          open={titleOpen}
          documentId={document.id}
          title={document.title}
          onOpenChange={setTitleOpen}
        />
      ) : null}
      {document && lineOpen ? (
        <DrawerExpenseLineForm
          open={lineOpen}
          document={document}
          expense={editingLine}
          onOpenChange={(open) => {
            setLineOpen(open);
            if (!open) setEditingLine(null);
          }}
        />
      ) : null}
      {returnLineId ? (
        <DrawerExpenseReturn
          open
          expenseId={returnLineId}
          onOpenChange={(open) => {
            if (!open) setReturnLineId(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={confirmKind != null}
        onOpenChange={(open) => {
          if (!open) {
            setConfirmKind(null);
            setLineTarget(null);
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
