import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t } from "@/i18n/t";

export function OrgChartToolbar({
  query,
  showInactive,
  onQueryChange,
  onShowInactiveChange,
  onExpandAll,
  onCollapseAll,
}: {
  query: string;
  showInactive: boolean;
  onQueryChange: (value: string) => void;
  onShowInactiveChange: (value: boolean) => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-3 rounded-xl border border-border bg-card p-3">
      <div className="min-w-[200px] flex-1">
        <Label htmlFor="org-chart-search" className="sr-only">
          {t("org.chart.searchPlaceholder")}
        </Label>
        <Input
          id="org-chart-search"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          placeholder={t("org.chart.searchPlaceholder")}
          autoComplete="off"
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="outline" onClick={onExpandAll}>
          {t("org.chart.expandAll")}
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={onCollapseAll}>
          {t("org.chart.collapseAll")}
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <input
          id="org-chart-inactive"
          type="checkbox"
          className="size-4 rounded border border-border"
          checked={showInactive}
          onChange={(event) => onShowInactiveChange(event.target.checked)}
        />
        <Label htmlFor="org-chart-inactive" className="text-sm font-normal">
          {t("org.chart.showInactive")}
        </Label>
      </div>
    </div>
  );
}