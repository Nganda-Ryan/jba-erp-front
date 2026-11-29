import { OrgChartPoleNode } from "@/components/features/organization/chart/OrgChartPoleNode";
import { t } from "@/i18n/t";
import { resolvePersonName } from "@/lib/org-chart/build-org-index";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreeDepartmentDto } from "@/types/dto/organization/org-tree.dto";

export function OrgChartDepartmentNode({
  department,
  index,
  expanded,
  highlighted,
  expandedPoleIds,
  highlightPoleIds,
  highlightMemberIds,
  selectedMemberId,
  onToggle,
  onOpenDepartment,
  onTogglePole,
  onOpenPole,
  onSelectMember,
}: {
  department: OrgTreeDepartmentDto;
  index: Map<string, OrgChartPersonIndex>;
  expanded: boolean;
  highlighted: boolean;
  expandedPoleIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  onToggle: () => void;
  onOpenDepartment: () => void;
  onTogglePole: (poleId: string) => void;
  onOpenPole: (poleId: string) => void;
  onSelectMember: (userId: string) => void;
}) {
  const headName = resolvePersonName(index, department.headUserId);

  return (
    <li className="flex flex-col items-center" role="none">
      <div
        role="treeitem"
        aria-expanded={expanded}
        className={`w-[260px] rounded-lg border border-border bg-card p-3 ${
          highlighted ? "ring-2 ring-primary/30" : ""
        }`}
      >
        <button
          type="button"
          className="text-left text-base font-semibold text-primary underline-offset-2 hover:underline"
          onClick={onOpenDepartment}
        >
          {department.name}
        </button>
        {headName ? (
          <p className="mt-1 text-xs text-muted-foreground">
            {t("org.chart.field.head")} : {headName}
          </p>
        ) : null}
        <p className="mt-1 text-xs text-muted-foreground">
          {t("org.chart.poleCount", undefined, { count: department.poles.length })}
        </p>
        <button
          type="button"
          className="mt-2 text-xs text-muted-foreground underline"
          onClick={onToggle}
        >
          {expanded ? "−" : "+"}
        </button>
      </div>
      {expanded ? (
        <ul className="org-chart-dept-children" role="group">
          {department.poles.map((pole) => (
            <OrgChartPoleNode
              key={pole.id}
              pole={pole}
              index={index}
              expanded={expandedPoleIds.has(pole.id)}
              highlighted={highlightPoleIds.has(pole.id)}
              highlightMemberIds={highlightMemberIds}
              selectedMemberId={selectedMemberId}
              onToggle={() => onTogglePole(pole.id)}
              onOpenPole={() => onOpenPole(pole.id)}
              onSelectMember={onSelectMember}
            />
          ))}
        </ul>
      ) : null}
    </li>
  );
}