export const ORG_CHART_DEFAULT_LEVEL = 2;

export const ORG_CHART_SEARCH_DEBOUNCE_MS = 300;

/** Parses toolbar level from URL; active search forces custom expansion (-1). */
export function parseOrgChartLevel(
  levelParam: string | null,
  q: string,
): number {
  if (q.trim()) return -1;
  if (levelParam === "1" || levelParam === "2" || levelParam === "3") {
    return Number.parseInt(levelParam, 10);
  }
  if (levelParam === "4") {
    return 3;
  }
  return ORG_CHART_DEFAULT_LEVEL;
}

export function parseOrgChartShowInactive(inactiveParam: string | null): boolean {
  return inactiveParam === "1";
}

export type OrgChartUrlFilters = {
  q: string;
  departmentId: string;
  showInactive: boolean;
  chartLevel: number;
};

export function readOrgChartFiltersFromSearchParams(
  get: (key: string) => string | null,
): OrgChartUrlFilters {
  const q = get("q") ?? "";
  return {
    q,
    departmentId: get("departmentId") ?? "",
    showInactive: parseOrgChartShowInactive(get("inactive")),
    chartLevel: parseOrgChartLevel(get("level"), q),
  };
}

export function hasOrgChartFilterOverrides(filters: OrgChartUrlFilters): boolean {
  return (
    filters.q.trim() !== "" ||
    filters.departmentId !== "" ||
    filters.showInactive ||
    filters.chartLevel !== ORG_CHART_DEFAULT_LEVEL
  );
}

export const ORG_CHART_FILTER_URL_RESET: Record<string, null> = {
  q: null,
  departmentId: null,
  inactive: null,
  level: null,
};