import { OrgChartMemberNode } from "@/components/features/organization/chart/OrgChartMemberNode";
import { t } from "@/i18n/t";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreeMemberDto } from "@/types/dto/organization/org-tree.dto";

export function OrgChartUnassignedSection({
  members,
  index,
  highlightMemberIds,
  selectedMemberId,
  onSelectMember,
}: {
  members: OrgTreeMemberDto[];
  index: Map<string, OrgChartPersonIndex>;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  onSelectMember: (userId: string) => void;
}) {
  if (members.length === 0) return null;

  return (
    <section className="mt-8 w-full max-w-3xl">
      <h2 className="mb-2 text-sm font-semibold">{t("org.chart.unassigned")}</h2>
      <ul className="flex flex-col gap-2" role="group">
        {members.map((member) => (
          <li key={member.userId} role="none">
            <OrgChartMemberNode
              member={member}
              poleLeadUserId={null}
              index={index}
              highlighted={highlightMemberIds.has(member.userId)}
              selected={selectedMemberId === member.userId}
              onSelect={() => onSelectMember(member.userId)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}