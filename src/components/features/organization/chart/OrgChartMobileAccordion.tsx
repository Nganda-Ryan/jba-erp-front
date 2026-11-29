import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { OrgChartMemberNode } from "@/components/features/organization/chart/OrgChartMemberNode";
import { t } from "@/i18n/t";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

export function OrgChartMobileAccordion({
  tree,
  index,
  highlightMemberIds,
  selectedMemberId,
  onOpenDepartment,
  onOpenPole,
  onSelectMember,
}: {
  tree: OrgTreeDto;
  index: Map<string, OrgChartPersonIndex>;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
}) {
  return (
    <div className="md:hidden">
      <Accordion type="multiple" className="w-full">
        {tree.departments.map((department) => (
          <AccordionItem key={department.id} value={department.id}>
            <AccordionTrigger className="min-h-11 text-left">
              <button
                type="button"
                className="font-semibold text-primary"
                onClick={(event) => {
                  event.stopPropagation();
                  onOpenDepartment(department.id);
                }}
              >
                {department.name}
              </button>
            </AccordionTrigger>
            <AccordionContent>
              <Accordion type="multiple">
                {department.poles.map((pole) => (
                  <AccordionItem key={pole.id} value={pole.id}>
                    <AccordionTrigger className="min-h-11 pl-2 text-left">
                      <button
                        type="button"
                        className="text-sm font-medium text-primary"
                        onClick={(event) => {
                          event.stopPropagation();
                          onOpenPole(pole.id);
                        }}
                      >
                        {pole.name}
                      </button>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-2 pl-2">
                      {pole.members.map((member) => (
                        <OrgChartMemberNode
                          key={member.userId}
                          member={member}
                          poleLeadUserId={pole.leadUserId}
                          index={index}
                          highlighted={highlightMemberIds.has(member.userId)}
                          selected={selectedMemberId === member.userId}
                          onSelect={() => onSelectMember(member.userId)}
                        />
                      ))}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {tree.unassignedMembers.length > 0 ? (
        <section className="mt-4">
          <h2 className="mb-2 text-sm font-semibold">{t("org.chart.unassigned")}</h2>
          <div className="space-y-2">
            {tree.unassignedMembers.map((member) => (
              <OrgChartMemberNode
                key={member.userId}
                member={member}
                poleLeadUserId={null}
                index={index}
                highlighted={highlightMemberIds.has(member.userId)}
                selected={selectedMemberId === member.userId}
                onSelect={() => onSelectMember(member.userId)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}