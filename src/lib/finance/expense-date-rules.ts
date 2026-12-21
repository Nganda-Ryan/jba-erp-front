import { startOfDay } from "date-fns";

import { parseIsoDate } from "@/lib/utils";
import type { ExpenseKindDto } from "@/types/dto/finance/expenses.dto";

export function expenseDateBounds(
  kind: ExpenseKindDto,
  disbursed: boolean,
): {
  minDate?: Date;
  maxDate?: Date;
} {
  const today = startOfDay(new Date());
  if (kind === "ALREADY_PAID" || disbursed) {
    return { maxDate: today };
  }
  return { minDate: today };
}

export function isExpenseDateAllowed(
  kind: ExpenseKindDto,
  isoDate: string,
  disbursed: boolean,
): boolean {
  const date = parseIsoDate(isoDate);
  if (!date) return false;
  const day = startOfDay(date);
  const today = startOfDay(new Date());
  if (kind === "ALREADY_PAID" || disbursed) {
    return day <= today;
  }
  return day >= today;
}
