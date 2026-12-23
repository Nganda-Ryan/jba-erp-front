import { t } from "@/i18n/t";
import { frenchCountLabel } from "@/lib/i18n/french-count";

export function orgChartListPeopleCountLabel(count: number): string {
  return frenchCountLabel(
    count,
    t("org.chart.list.peopleCountOne"),
    t("org.chart.list.peopleCountMany"),
  );
}

export function orgChartListMemberCountLabel(count: number): string {
  return frenchCountLabel(
    count,
    t("org.chart.list.memberCountOne"),
    t("org.chart.list.memberCountMany"),
  );
}

export function orgChartPoleCountLabel(count: number): string {
  return frenchCountLabel(
    count,
    t("org.chart.poleCountOne"),
    t("org.chart.poleCountMany"),
  );
}

export function orgChartMemberCountLabel(count: number): string {
  return frenchCountLabel(
    count,
    t("org.chart.memberCountOne"),
    t("org.chart.memberCountMany"),
  );
}