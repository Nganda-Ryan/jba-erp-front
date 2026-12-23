import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  hasOrgChartFilterOverrides,
  ORG_CHART_DEFAULT_LEVEL,
  parseOrgChartLevel,
  parseOrgChartShowInactive,
  readOrgChartFiltersFromSearchParams,
} from "@/lib/org-chart/org-chart-url-params";

describe("org-chart URL params", () => {
  it("defaults level to 2 without query params", () => {
    assert.equal(parseOrgChartLevel(null, ""), ORG_CHART_DEFAULT_LEVEL);
    assert.equal(parseOrgChartLevel("3", ""), 3);
  });

  it("forces custom level when search is non-empty", () => {
    assert.equal(parseOrgChartLevel("3", "alice"), -1);
  });

  it("detects inactive flag", () => {
    assert.equal(parseOrgChartShowInactive(null), false);
    assert.equal(parseOrgChartShowInactive("1"), true);
  });

  it("reads filters from search params", () => {
    const params = new URLSearchParams(
      "q=dev&departmentId=abc&inactive=1&level=4",
    );
    const filters = readOrgChartFiltersFromSearchParams((key) => params.get(key));
    assert.equal(filters.q, "dev");
    assert.equal(filters.departmentId, "abc");
    assert.equal(filters.showInactive, true);
    assert.equal(filters.chartLevel, -1);
  });

  it("knows when filters differ from defaults", () => {
    assert.equal(
      hasOrgChartFilterOverrides({
        q: "",
        departmentId: "",
        showInactive: false,
        chartLevel: ORG_CHART_DEFAULT_LEVEL,
      }),
      false,
    );
    assert.equal(
      hasOrgChartFilterOverrides({
        q: "",
        departmentId: "d1",
        showInactive: false,
        chartLevel: ORG_CHART_DEFAULT_LEVEL,
      }),
      true,
    );
  });
});