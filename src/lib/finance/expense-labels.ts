import { t } from "@/i18n/t";
import type {
  ExpenseDocumentStatusDto,
  ExpenseKindDto,
  ExpenseLineStatusDto,
} from "@/types/dto/finance/expenses.dto";

export type ExpenseBadgeVariant =
  | "muted"
  | "info"
  | "warning"
  | "secondary"
  | "success"
  | "outline"
  | "danger";

export function expenseKindLabel(kind: ExpenseKindDto): string {
  return kind === "ALREADY_PAID"
    ? t("expenses.kind.ALREADY_PAID")
    : t("expenses.kind.TO_PAY");
}

export function expenseDocumentKindLabel(kind: ExpenseKindDto): string {
  return kind === "ALREADY_PAID"
    ? t("expenses.document.invoice")
    : t("expenses.document.quote");
}

/** Accepted reimbursement invoices are displayed as "Décaissé" on the front end. */
export function expenseDocumentStatusLabel(
  status: ExpenseDocumentStatusDto,
  kind: ExpenseKindDto,
): string {
  if (status === "ACCEPTED" && kind === "ALREADY_PAID") {
    return t("expenses.status.ACCEPTED_ALREADY_PAID");
  }
  return t(`expenses.status.${status}`);
}

export function expenseLineStatusLabel(status: ExpenseLineStatusDto): string {
  return t(`expenses.lineStatus.${status}`);
}

export function expenseStatusBadgeVariant(
  status: ExpenseDocumentStatusDto | ExpenseLineStatusDto,
): ExpenseBadgeVariant {
  switch (status) {
    case "DRAFT":
      return "muted";
    case "SUBMITTED":
    case "SETTLEMENT_SUBMITTED":
      return "info";
    case "RETURNED":
      return "danger";
    case "IN_PROGRESS":
      return "warning";
    case "APPROVED":
    case "COMPLETED":
      return "secondary";
    case "ACCEPTED":
      return "success";
  }
}

export function expenseKindBadgeVariant(kind: ExpenseKindDto): ExpenseBadgeVariant {
  return kind === "ALREADY_PAID" ? "outline" : "secondary";
}
