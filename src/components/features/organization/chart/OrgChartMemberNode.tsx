import { Star } from "lucide-react";

import { OrgChartPersonLabel } from "@/components/features/organization/chart/OrgChartPersonLabel";
import { RoleBadgeList } from "@/components/features/organization/chart/RoleBadge";
import { AccountStatusBadge } from "@/components/common/AccountStatusBadge";
import { t } from "@/i18n/t";
import { resolvePersonName } from "@/lib/org-chart/build-org-index";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreeMemberDto } from "@/types/dto/organization/org-tree.dto";

export function OrgChartMemberNode({
  member,
  poleLeadUserId,
  index,
  highlighted,
  selected,
  onSelect,
}: {
  member: OrgTreeMemberDto;
  poleLeadUserId: string | null;
  index: Map<string, OrgChartPersonIndex>;
  highlighted: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const isPoleLead = poleLeadUserId === member.userId;
  const pmName = resolvePersonName(index, member.pmUserId);

  return (
    <button
      type="button"
      role="treeitem"
      className={`flex w-full min-h-14 flex-col gap-1 rounded-lg border border-border bg-card p-2 text-left transition-colors hover:border-muted-foreground/40 ${
        selected ? "border-2 border-primary bg-primary/5" : ""
      } ${highlighted ? "ring-2 ring-primary/30" : ""}`}
      onClick={onSelect}
    >
      <span className="flex flex-wrap items-center gap-2">
        <OrgChartPersonLabel fullName={member.fullName} />
        {!member.isActive ? <AccountStatusBadge isActive={false} /> : null}
        {isPoleLead ? (
          <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-600">
            <Star size={12} aria-hidden className="fill-current" />
            {t("org.chart.leadBadge")}
          </span>
        ) : null}
      </span>
      {pmName ? (
        <span className="text-xs text-muted-foreground">
          {t("org.chart.field.pm")} : {pmName}
        </span>
      ) : null}
      <RoleBadgeList roles={member.roles} />
    </button>
  );
}