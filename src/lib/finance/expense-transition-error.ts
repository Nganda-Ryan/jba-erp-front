import { t } from "@/i18n/t";
import type { ApiResponse } from "@/types/api-response";

function detailsRecord(details: unknown): Record<string, unknown> | null {
  if (!details || typeof details !== "object" || Array.isArray(details)) return null;
  return details as Record<string, unknown>;
}

function missingProofLabels(details: Record<string, unknown>): string[] {
  const labels = details.missingLineLabels;
  if (!Array.isArray(labels)) return [];
  return labels.filter((label): label is string => typeof label === "string" && label.trim().length > 0);
}

export function expenseTransitionFallback(res: ApiResponse<unknown>): string {
  const details = detailsRecord(res.details);
  const reason = details?.reason;
  if (reason === "PROOF_REQUIRED") {
    const labels = details ? missingProofLabels(details) : [];
    if (labels.length > 0) {
      return t("errors.expenses.proofRequiredLines", undefined, {
        labels: labels.join(", "),
      });
    }
    return t("errors.expenses.proofRequired");
  }
  if (reason === "EMPTY_DOCUMENT") return t("errors.expenses.emptyDocument");
  return t("errors.expenses.transition");
}
