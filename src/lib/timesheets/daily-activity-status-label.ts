import { t } from "@/i18n/t";
import type { FrMessageKey } from "@/i18n/fr";
import type { DailyActivityStatusDto, MonthlyDayKindDto } from "@/types/dto/timesheets/daily-timesheets.dto";

export function dailyActivityStatusLabel(status: DailyActivityStatusDto): string {
  if (status === "REJECTED") return t("status.TIMESHEET_REJECTED");
  const key = `status.${status}` as FrMessageKey;
  return t(key);
}

export function monthlyDayKindLabel(kind: MonthlyDayKindDto): string {
  return t(`timesheets.monthly.kind.${kind}`);
}

export function monthlyDayKindBadgeVariant(
  kind: MonthlyDayKindDto,
): "success" | "info" | "warning" | "danger" | "muted" {
  if (kind === "WORK") return "success";
  if (kind === "LEAVE") return "info";
  if (kind === "ABSENCE" || kind === "INCOMPLETE") return "warning";
  if (kind === "MISSING") return "danger";
  return "muted";
}
