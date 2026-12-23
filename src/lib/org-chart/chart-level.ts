import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

/** Toolbar levels 1–3; level 3 fully expands directions and poles (there is no deeper tier). */
export const ORG_CHART_MAX_LEVEL = 3;

export type OrgChartExpandedSets = {
  departmentIds: Set<string>;
  poleIds: Set<string>;
};

/** Maps toolbar level (1–4) to department / pole expansion, aligned with the ERP prototype. */
export function expandedSetsForLevel(
  level: number,
  tree: OrgTreeDto,
): OrgChartExpandedSets {
  const departmentIds = tree.departments.map((department) => department.id);
  const poleIds = tree.departments.flatMap((department) =>
    department.poles.map((pole) => pole.id),
  );

  if (level <= 1) {
    return { departmentIds: new Set(), poleIds: new Set() };
  }
  if (level === 2) {
    return {
      departmentIds: new Set(departmentIds),
      poleIds: new Set(),
    };
  }
  return {
    departmentIds: new Set(departmentIds),
    poleIds: new Set(poleIds),
  };
}