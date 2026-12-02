import { List, Network, Printer, Table2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Combobox } from "@/components/ui/combobox";
import { t } from "@/i18n/t";

export function OrgChartToolbar({
  query,
  view,
  departmentId,
  departmentOptions,
  treeAction,
  onViewChange,
  onDepartmentChange,
  onQueryChange,
  onExpandAll,
  onCollapseAll,
}: {
  query: string;
  view: "tree" | "list" | "table";
  departmentId: string;
  departmentOptions: { value: string; label: string }[];
  treeAction: "expand" | "reduce" | null;
  onViewChange: (value: "tree" | "list" | "table") => void;
  onDepartmentChange: (value: string) => void;
  onQueryChange: (value: string) => void;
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
      <ButtonGroup aria-label={t("org.chart.view.group")}>
        {([
          ["tree", Network, "org.chart.view.tree"],
          ["list", List, "org.chart.view.list"],
          ["table", Table2, "org.chart.view.table"],
        ] as const).map(([value, Icon, labelKey]) => (
          <Button
            key={value}
            type="button"
            size="sm"
            variant={view === value ? "secondary" : "outline"}
            className={view === value ? "border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100" : undefined}
            aria-pressed={view === value}
            onClick={() => onViewChange(value)}
          >
            <Icon size={16} aria-hidden />
            {t(labelKey)}
          </Button>
        ))}
      </ButtonGroup>
      <div className="min-w-48 flex-1">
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
        <ButtonGroup aria-label={t("org.chart.treeControls.group")}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={treeAction === "expand"}
            className={treeAction === "expand" ? "border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100" : undefined}
            onClick={onExpandAll}
          >
            {t("org.chart.expandAll")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={treeAction === "reduce"}
            className={treeAction === "reduce" ? "border-orange-200 bg-orange-50 text-orange-900 hover:bg-orange-100" : undefined}
            onClick={onCollapseAll}
          >
            {t("org.chart.collapseAll")}
          </Button>
        </ButtonGroup>
      ) : null}
      <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
        <Printer size={16} aria-hidden />
        {t("org.chart.print")}
      </Button>
    </div>
  );
}
