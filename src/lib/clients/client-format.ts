import { t } from "@/i18n/t";

export function formatClientHealthScore(healthScore: number | null | undefined): string {
  if (healthScore == null) return t("clients.health.unset");
  return String(healthScore);
}