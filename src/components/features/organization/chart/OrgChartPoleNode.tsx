import { Star } from "lucide-react";

import { OrgChartMemberNode } from "@/components/features/organization/chart/OrgChartMemberNode";
import { t } from "@/i18n/t";
import { resolvePersonName } from "@/lib/org-chart/build-org-index";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreePoleDto } from "@/types/dto/organization/org-tree.dto";

export function OrgChartPoleNode({
  pole,
  index,
  expanded,
  highlighted,
  highlightMemberIds,
  selectedMemberId,
  onToggle,
  onOpenPole,
  onSelectMember,
}: {
  pole: OrgTreePoleDto;
  index: Map<string, OrgChartPersonIndex>;
  expanded: boolean;
  highlighted: boolean;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  onToggle: () => void;
  onOpenPole: () => void;
  onSelectMember: (userId: string) => void;
}) {
  const leadName = resolvePersonName(index, pole.leadUserId);

  return (
    <li className="org-chart-pole-wrap" role="none">
      <div
        role="treeitem"
        aria-expanded={expanded}
        className={`w-[240px] rounded-lg border border-border bg-card p-3 ${
          highlighted ? "ring-2 ring-primary/30" : ""
        }`}
      >
        <button
          type="button"
          className="text-left font-semibold text-primary underline-offset-2 hover:underline"
          onClick={onOpenPole}
        >
          {pole.name}
        </button>
        <p className="mt-1 text-xs text-muted-foreground">
          {t("org.chart.memberCount", undefined, { count: pole.members.length })}
        </p>
        {leadName ? (
          <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Star size={12} aria-hidden className="text-amber-600" />
            {t("org.chart.field.lead")} : {leadName}
          </p>
        ) : null}
        <button
          type="button"
          className="mt-2 text-xs text-muted-foreground underline"
          onClick={onToggle}
          aria-label={expanded ? t("org.chart.collapseAll") : t("org.chart.expandAll")}
        >
          {expanded ? "−" : "+"}
        </button>
      </div>
      {expanded && pole.members.length > 0 ? (
        <ul className="org-chart-member-stack" role="group">
          {pole.members.map((member) => (
            <li key={member.userId} role="none">
              <OrgChartMemberNode
                member={member}
                poleLeadUserId={pole.leadUserId}
                index={index}
                highlighted={highlightMemberIds.has(member.userId)}
                selected={selectedMemberId === member.userId}
                onSelect={() => onSelectMember(member.userId)}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}