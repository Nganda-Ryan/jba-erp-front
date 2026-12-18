import { t } from "@/i18n/t";
import type {
  ExpenseKindDto,
  ExpenseStatusDto,
} from "@/types/dto/finance/expenses.dto";

export type ExpenseBadgeVariant =
  | "muted"
  | "info"
  | "warning"
  | "secondary"
  | "success"
  | "outline";

export function expenseKindLabel(kind: ExpenseKindDto): string {
  return kind === "ALREADY_PAID"
    ? t("expenses.kind.ALREADY_PAID")
    : t("expenses.kind.TO_PAY");
}

/** Accepted reimbursement (`ALREADY_PAID`) expenses are displayed as "Décaissé" on the front end. */
export function expenseStatusLabel(
  status: ExpenseStatusDto,
  kind: ExpenseKindDto,
): string {
  if (status === "ACCEPTED" && kind === "ALREADY_PAID") {
    return t("expenses.status.ACCEPTED_ALREADY_PAID");
  }
  return t(`expenses.status.${status}`);
}

export function expenseStatusBadgeVariant(
  status: ExpenseStatusDto,
): ExpenseBadgeVariant {
  switch (status) {
    case "DRAFT":
      return "muted";
    case "SUBMITTED":
      return "info";
    case "IN_PROGRESS":
      return "warning";
    case "COMPLETED":
      return "secondary";
    case "ACCEPTED":
      return "success";
  }
}

export function expenseKindBadgeVariant(kind: ExpenseKindDto): ExpenseBadgeVariant {
  return kind === "ALREADY_PAID" ? "outline" : "secondary";
}
