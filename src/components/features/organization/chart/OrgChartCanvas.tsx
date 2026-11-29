"use client";

import { useRef } from "react";
import { Minus, Plus } from "lucide-react";

import { OrgChartDepartmentNode } from "@/components/features/organization/chart/OrgChartDepartmentNode";
import { OrgChartUnassignedSection } from "@/components/features/organization/chart/OrgChartUnassignedSection";
import "./org-chart-tree.css";
import { Button } from "@/components/ui/button";
import { t } from "@/i18n/t";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

export function OrgChartCanvas({
  tree,
  index,
  expandedDepartmentIds,
  expandedPoleIds,
  highlightDepartmentIds,
  highlightPoleIds,
  highlightMemberIds,
  selectedMemberId,
  zoom,
  onZoomChange,
  onToggleDepartment,
  onTogglePole,
  onOpenDepartment,
  onOpenPole,
  onSelectMember,
}: {
  tree: OrgTreeDto;
  index: Map<string, OrgChartPersonIndex>;
  expandedDepartmentIds: Set<string>;
  expandedPoleIds: Set<string>;
  highlightDepartmentIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  zoom: number;
  onZoomChange: (value: number) => void;
  onToggleDepartment: (id: string) => void;
  onTogglePole: (id: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);

  function fitZoom() {
    const scroll = scrollRef.current;
    const stage = scroll?.querySelector("[data-org-stage]") as HTMLElement | null;
    if (!scroll || !stage) return;
    const next = Math.max(
      0.4,
      Math.min(1, Number(((scroll.clientWidth - 16) / stage.scrollWidth).toFixed(2))),
    );
    onZoomChange(next);
  }

  return (
    <div className="relative flex min-h-[420px] min-w-0 flex-1 flex-col">
      <div ref={scrollRef} className="relative min-h-0 flex-1 overflow-auto rounded-xl border border-border bg-muted/30">
        <div
          data-org-stage
          className="org-chart-tree inline-block min-w-full p-6"
          style={{ zoom }}
          role="tree"
          aria-label={t("org.chart.tab")}
        >
          <ul className="org-chart-root" role="none">
            {tree.departments.map((department) => (
              <OrgChartDepartmentNode
                key={department.id}
                department={department}
                index={index}
                expanded={expandedDepartmentIds.has(department.id)}
                highlighted={highlightDepartmentIds.has(department.id)}
                expandedPoleIds={expandedPoleIds}
                highlightPoleIds={highlightPoleIds}
                highlightMemberIds={highlightMemberIds}
                selectedMemberId={selectedMemberId}
                onToggle={() => onToggleDepartment(department.id)}
                onOpenDepartment={() => onOpenDepartment(department.id)}
                onTogglePole={onTogglePole}
                onOpenPole={onOpenPole}
                onSelectMember={onSelectMember}
              />
            ))}
          </ul>
          <OrgChartUnassignedSection
            members={tree.unassignedMembers}
            index={index}
            highlightMemberIds={highlightMemberIds}
            selectedMemberId={selectedMemberId}
            onSelectMember={onSelectMember}
          />
        </div>
      </div>
      <div className="absolute bottom-3 right-3 flex gap-1">
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label={t("org.chart.zoom.out")}
          onClick={() => onZoomChange(Math.max(0.4, Number((zoom - 0.1).toFixed(2))))}
        >
          <Minus size={16} aria-hidden />
        </Button>
        <Button type="button" size="sm" variant="secondary" onClick={fitZoom}>
          {t("org.chart.zoom.fit")}
        </Button>
        <Button
          type="button"
          size="icon"
          variant="secondary"
          aria-label={t("org.chart.zoom.in")}
          onClick={() => onZoomChange(Math.min(1.5, Number((zoom + 0.1).toFixed(2))))}
        >
          <Plus size={16} aria-hidden />
        </Button>
      </div>
    </div>
  );
}