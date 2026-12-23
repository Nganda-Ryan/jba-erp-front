import { Eraser, List, Network, Printer, Table2 } from "lucide-react";

import { OrgChartButtonGroup } from "@/components/features/organization/chart/OrgChartButtonGroup";
import { OrgChartLevelSelector } from "@/components/features/organization/chart/OrgChartLevelSelector";
import {
  orgChartSegmentButtonClass,
  orgChartSegmentPressedClass,
} from "@/components/features/organization/chart/org-chart-segment";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

export function OrgChartToolbar({
  query,
  view,
  departmentId,
  departmentOptions,
  chartLevel,
  showInactive,
  onViewChange,
  onDepartmentChange,
  onQueryChange,
  onLevelChange,
  onShowInactiveChange,
  showResetFilters,
  onResetFilters,
}: {
  query: string;
  view: "tree" | "list" | "table";
  departmentId: string;
  departmentOptions: { value: string; label: string }[];
  chartLevel: number;
  showInactive: boolean;
  showResetFilters: boolean;
  onViewChange: (value: "tree" | "list" | "table") => void;
  onDepartmentChange: (value: string) => void;
  onQueryChange: (value: string) => void;
  onLevelChange: (level: number) => void;
  onShowInactiveChange: (value: boolean) => void;
  onResetFilters: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
      <div className="min-w-[16rem] max-w-md flex-1 shrink-0 basis-64">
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

      <OrgChartButtonGroup aria-label={t("org.chart.view.group")}>
        {([
          ["tree", Network, "org.chart.view.tree"],
          ["list", List, "org.chart.view.list"],
          ["table", Table2, "org.chart.view.table"],
        ] as const).map(([value, Icon, labelKey]) => {
          const selected = view === value;
          return (
            <Button
              key={value}
              type="button"
              size="sm"
              variant="ghost"
              className={cn(
                orgChartSegmentButtonClass,
                orgChartSegmentPressedClass(selected),
              )}
              aria-pressed={selected}
              onClick={() => onViewChange(value)}
            >
              <Icon size={16} aria-hidden />
              {t(labelKey)}
            </Button>
          );
        })}
      </OrgChartButtonGroup>

      <div className="w-full min-w-[10rem] max-w-[14rem] shrink-0">
        <Label htmlFor="org-chart-department" className="sr-only">
          {t("org.chart.filter.department")}
        </Label>
        <Combobox
          value={departmentId}
          options={departmentOptions}
          onChange={onDepartmentChange}
          placeholder={t("org.chart.filter.department")}
        />
      </div>

      {view === "tree" ? (
        <OrgChartLevelSelector value={chartLevel} onChange={onLevelChange} />
      ) : null}

      <label className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-2 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={showInactive}
          onChange={(event) => onShowInactiveChange(event.target.checked)}
          className="size-4 accent-primary"
        />
        {t("org.chart.filter.showInactive")}
      </label>

      {showResetFilters ? (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-8 shrink-0 shadow-none"
          aria-label={t("org.chart.filter.resetAria")}
          onClick={onResetFilters}
        >
          <Eraser size={16} aria-hidden />
          {t("org.chart.filter.reset")}
        </Button>
      ) : null}

      <Button
        type="button"
        size="sm"
        variant="outline"
        className="shrink-0"
        onClick={() => window.print()}
      >
        <Printer size={16} aria-hidden />
        {t("org.chart.print")}
      </Button>
    </div>
  );
}