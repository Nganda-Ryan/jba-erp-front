"use client";

import {
  Banknote,
  Check,
  MoreHorizontal,
  PanelRightOpen,
  Pencil,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { t } from "@/i18n/t";
import type { ExpenseDocumentDto } from "@/types/dto/finance/expenses.dto";

export function hasExpenseDocumentActions(
  document: ExpenseDocumentDto,
  includeView = false,
): boolean {
  const abilities = document.abilities;
  return (
    includeView ||
    abilities.canEdit ||
    abilities.canSubmit ||
    abilities.canSubmitSettlement ||
    abilities.canRecall ||
    abilities.canDisburse ||
    abilities.canSettle ||
    abilities.canDelete
  );
}

export function ExpenseDocumentActionsMenu({
  document,
  variant = "row",
  onView,
  onEditTitle,
  onSubmit,
  onRecall,
  onDisburse,
  onSubmitSettlement,
  onSettle,
  onDelete,
}: {
  document: ExpenseDocumentDto;
  variant?: "header" | "row";
  onView?: () => void;
  onEditTitle: () => void;
  onSubmit: () => void;
  onRecall: () => void;
  onDisburse: () => void;
  onSubmitSettlement: () => void;
  onSettle: () => void;
  onDelete: () => void;
}) {
  const abilities = document.abilities;
  const canSend = abilities.canSubmit || abilities.canSubmitSettlement;
  const submitSettlement =
    abilities.canSubmitSettlement || Boolean(document.disbursedAt);
  if (!hasExpenseDocumentActions(document, Boolean(onView))) return null;

  return (
    <div
      className="flex justify-end"
      onClick={(event) => event.stopPropagation()}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant={variant === "header" ? "outline" : "ghost"}
            size={variant === "header" ? "sm" : "icon"}
            className={
              variant === "header"
                ? "shrink-0"
                : "size-8 text-muted-foreground"
            }
            aria-label={t("expenses.actionsMenu")}
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <MoreHorizontal size={16} aria-hidden />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="min-w-48"
          onClick={(event) => event.stopPropagation()}
        >
          {onView ? (
            <DropdownMenuItem onSelect={onView}>
              <PanelRightOpen aria-hidden />
              {t("expenses.view")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canEdit ? (
            <DropdownMenuItem onSelect={onEditTitle}>
              <Pencil aria-hidden />
              {t("expenses.detail.editTitle")}
            </DropdownMenuItem>
          ) : null}
          {canSend ? (
            <DropdownMenuItem
              onSelect={submitSettlement ? onSubmitSettlement : onSubmit}
            >
              <Send aria-hidden />
              {submitSettlement
                ? t("expenses.detail.submitSettlement")
                : t("expenses.detail.submit")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canRecall ? (
            <DropdownMenuItem onSelect={onRecall}>
              <Undo2 aria-hidden />
              {t("expenses.detail.recall")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canDisburse ? (
            <DropdownMenuItem onSelect={onDisburse}>
              <Banknote aria-hidden />
              {t("expenses.detail.disburse")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canSettle ? (
            <DropdownMenuItem onSelect={onSettle}>
              <Check aria-hidden />
              {t("expenses.detail.settle")}
            </DropdownMenuItem>
          ) : null}
          {abilities.canDelete ? (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={onDelete}>
                <Trash2 aria-hidden />
                {t("expenses.detail.delete")}
              </DropdownMenuItem>
            </>
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
