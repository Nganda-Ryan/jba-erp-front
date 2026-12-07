import { OrgChartButtonGroup } from "@/components/features/organization/chart/OrgChartButtonGroup";
import {
  orgChartSegmentButtonClass,
  orgChartSegmentLabelClass,
  orgChartSegmentPressedClass,
} from "@/components/features/organization/chart/org-chart-segment";
import { Button } from "@/components/ui/button";
import { ORG_CHART_MAX_LEVEL } from "@/lib/org-chart/chart-level";
import { t } from "@/i18n/t";
import { cn } from "@/lib/utils";

type OrgChartLevelSelectorProps = {
  value: number;
  onChange: (level: number) => void;
  maxLevel?: number;
};

export function OrgChartLevelSelector({
  value,
  onChange,
  maxLevel = ORG_CHART_MAX_LEVEL,
}: OrgChartLevelSelectorProps) {
  const levels = Array.from({ length: maxLevel }, (_, index) => index + 1);

  return (
    <OrgChartButtonGroup
      className="shrink-0"
      aria-label={t("org.chart.level.group")}
    >
      <Button
        type="button"
        size="sm"
        variant="ghost"
        tabIndex={-1}
        className={orgChartSegmentLabelClass}
        aria-hidden
      >
        {t("org.chart.level.label")}
      </Button>
      {levels.map((level) => {
        const selected = value === level;
        return (
          <Button
            key={level}
            type="button"
            size="sm"
            variant="ghost"
            className={cn(
              orgChartSegmentButtonClass,
              "min-w-10 px-3",
              orgChartSegmentPressedClass(selected),
            )}
            aria-pressed={selected}
            aria-label={t("org.chart.level.expandTo", undefined, {
              level: String(level),
            })}
            onClick={() => onChange(level)}
          >
            {level}
          </Button>
        );
      })}
    </OrgChartButtonGroup>
  );
}