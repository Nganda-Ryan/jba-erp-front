"use client";

import { useState } from "react";
import {
  Banknote,
  Calendar,
  CircleCheck,
  Clock,
  FileText,
  Trash2,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { DetailFieldRow } from "@/components/cards/detail-ui";
import { ExpenseAttachmentsSection } from "@/components/features/finance/expenses/ExpenseAttachmentsSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { applyApiMutationError } from "@/hooks/useApiMutationError";
import {
  useExpense,
  useExpenseAccept,
  useExpenseComplete,
  useExpenseDelete,
  useExpenseDisburse,
  useExpenseSubmit,
} from "@/hooks/useExpenses";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import {
  expenseKindBadgeVariant,
  expenseKindLabel,
  expenseStatusBadgeVariant,
  expenseStatusLabel,
} from "@/lib/finance/expense-labels";
import { formatPriceXaf, formatShortDate } from "@/lib/utils";

type ConfirmKind = "submit" | "disburse" | "complete" | "accept" | "delete";

type DrawerExpenseDetailProps = {
  open: boolean;
  expenseId: string | null;
  onOpenChange: (open: boolean) => void;
};

export function DrawerExpenseDetail({
  open,
  expenseId,
  onOpenChange,
}: DrawerExpenseDetailProps) {
  const detail = useExpense(expenseId, open && Boolean(expenseId));
  const submit = useExpenseSubmit();
  const disburse = useExpenseDisburse();
  const complete = useExpenseComplete();
  const accept = useExpenseAccept();
  const remove = useExpenseDelete();
  const [confirm, setConfirm] = useState<ConfirmKind | null>(null);

  const expense = detail.data?.error ? null : detail.data?.data;
  const pending =
    submit.isPending ||
    disburse.isPending ||
    complete.isPending ||
    accept.isPending ||
    remove.isPending;
  const unset = t("expenses.detail.field.unset");

  async function runMutation(kind: ConfirmKind) {
    if (!expense) return;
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
      setConfirm(null);
      onOpenChange(false);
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
    setConfirm(null);
  }

  const primaryAction: ConfirmKind | null = expense
    ? expense.abilities.canSubmit
      ? "submit"
      : expense.abilities.canDisburse
        ? "disburse"
        : expense.abilities.canComplete
          ? "complete"
          : expense.abilities.canAccept
            ? "accept"
            : null
    : null;
  const completeBlocked =
    primaryAction === "complete" && (expense?.attachmentCount ?? 0) === 0;

  const confirmLabels: Record<
    ConfirmKind,
    { title: string; description: string; confirm: string }
  > = {
    submit: {
      title: t("expenses.confirm.submitTitle"),
      description: t("expenses.confirm.submitDescription"),
      confirm: t("expenses.detail.submit"),
    },
    disburse: {
      title: t("expenses.confirm.disburseTitle"),
      description: t("expenses.confirm.disburseDescription"),
      confirm: t("expenses.detail.disburse"),
    },
    complete: {
      title: t("expenses.confirm.completeTitle"),
      description: t("expenses.confirm.completeDescription"),
      confirm: t("expenses.detail.complete"),
    },
    accept: {
      title: t("expenses.confirm.acceptTitle"),
      description: t("expenses.confirm.acceptDescription"),
      confirm: t("expenses.detail.accept"),
    },
    delete: {
      title: t("expenses.confirm.deleteTitle"),
      description: t("expenses.confirm.deleteDescription", undefined, {
        label: expense?.label ?? "",
      }),
      confirm: t("expenses.detail.delete"),
    },
  };
  const primaryLabel: Record<Exclude<ConfirmKind, "delete">, string> = {
    submit: t("expenses.detail.submit"),
    disburse: t("expenses.detail.disburse"),
    complete: t("expenses.detail.complete"),
    accept: t("expenses.detail.accept"),
  };

  return (
    <>
      <Drawer open={open} onOpenChange={onOpenChange}>
        <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
          <DrawerHeader className="space-y-2 border-b border-border px-4 pb-3 text-left">
            <div className="flex items-start justify-between gap-3">
              <DrawerTitle>{t("expenses.detail.title")}</DrawerTitle>
              {expense ? (
                <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
                  <Badge variant={expenseStatusBadgeVariant(expense.status)}>
                    {expenseStatusLabel(expense.status, expense.kind)}
                  </Badge>
                  <Badge variant={expenseKindBadgeVariant(expense.kind)}>
                    {expenseKindLabel(expense.kind)}
                  </Badge>
                  {expense.abilities.canDelete ? (
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="size-8 text-muted-foreground"
                      disabled={pending}
                      aria-label={t("expenses.detail.delete")}
                      onClick={() => setConfirm("delete")}
                    >
                      <Trash2 size={16} className="text-destructive" aria-hidden />
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
            <DrawerDescription className="sr-only">
              {expense
                ? `${expense.label} · ${expenseStatusLabel(expense.status, expense.kind)}`
                : t("expenses.detail.loading")}
            </DrawerDescription>
            {expense ? (
              <p className="text-xs leading-snug text-muted-foreground">
                {expense.cashoutTypeName}
              </p>
            ) : null}
          </DrawerHeader>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {detail.isPending ? (
              <div
                className="space-y-3"
                role="status"
                aria-label={t("expenses.detail.loading")}
              >
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-24 w-full" />
              </div>
            ) : !expense ? (
              <p className="text-sm text-destructive" role="alert">
                {detail.data?.error
                  ? getApiErrorMessage(detail.data, t("expenses.detail.missing"))
                  : t("expenses.detail.missing")}
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  <DetailFieldRow
                    icon={FileText}
                    label={t("expenses.detail.field.label")}
                    value={expense.label}
                  />
                  <DetailFieldRow
                    icon={Banknote}
                    label={t("expenses.detail.field.amount")}
                    value={formatPriceXaf(expense.amount)}
                  />
                  <DetailFieldRow
                    icon={Calendar}
                    label={t("expenses.detail.field.date")}
                    value={formatShortDate(expense.expenseDate, unset)}
                  />
                  <DetailFieldRow
                    icon={User}
                    label={t("expenses.detail.field.author")}
                    value={expense.createdByName ?? t("expenses.authorUnset")}
                  />
                  <DetailFieldRow
                    icon={Clock}
                    label={t("expenses.detail.field.createdAt")}
                    value={formatShortDate(expense.createdAt, unset)}
                  />
                  <DetailFieldRow
                    icon={Clock}
                    label={t("expenses.detail.field.submittedAt")}
                    value={formatShortDate(expense.submittedAt, unset)}
                  />
                  {expense.disbursedAt ? (
                    <DetailFieldRow
                      icon={Clock}
                      label={t("expenses.detail.field.disbursedAt")}
                      value={formatShortDate(expense.disbursedAt, unset)}
                    />
                  ) : null}
                  {expense.completedAt ? (
                    <DetailFieldRow
                      icon={CircleCheck}
                      label={t("expenses.detail.field.completedAt")}
                      value={formatShortDate(expense.completedAt, unset)}
                    />
                  ) : null}
                  {expense.acceptedAt ? (
                    <DetailFieldRow
                      icon={CircleCheck}
                      label={t("expenses.detail.field.acceptedAt")}
                      value={formatShortDate(expense.acceptedAt, unset)}
                    />
                  ) : null}
                </div>

                <ExpenseAttachmentsSection
                  expenseId={expense.id}
                  canManage={expense.abilities.canManageAttachments}
                />

                {completeBlocked ? (
                  <p className="text-xs text-muted-foreground">
                    {t("expenses.detail.proofRequired")}
                  </p>
                ) : null}
              </>
            )}
          </div>

          <DrawerFooter className="flex-row justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => onOpenChange(false)}
            >
              {t("expenses.detail.close")}
            </Button>
            {expense && primaryAction ? (
              <Button
                type="button"
                disabled={pending || completeBlocked}
                onClick={() => setConfirm(primaryAction)}
              >
                {primaryLabel[primaryAction]}
              </Button>
            ) : null}
          </DrawerFooter>
        </DrawerContent>
      </Drawer>

      <ConfirmDialog
        open={confirm != null}
        onOpenChange={(next) => {
          if (!next) setConfirm(null);
        }}
        title={confirm ? confirmLabels[confirm].title : ""}
        description={confirm ? confirmLabels[confirm].description : undefined}
        confirmLabel={confirm ? confirmLabels[confirm].confirm : ""}
        confirmVariant={confirm === "delete" ? "destructive" : "default"}
        pending={pending}
        onConfirm={() => {
          if (confirm) void runMutation(confirm);
        }}
      />
    </>
  );
}