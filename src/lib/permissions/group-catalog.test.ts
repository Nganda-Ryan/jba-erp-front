import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { groupPermissionCatalog } from "./group-catalog";

describe("groupPermissionCatalog", () => {
  const items = [
    { code: "users.read", domain: "users", isSalaryRestricted: false },
    { code: "org.chart.read", domain: "org", isSalaryRestricted: false },
    { code: "salary.read", domain: "salary", isSalaryRestricted: true },
  ];

  it("groups by domain order and filters search", () => {
    const groups = groupPermissionCatalog(items, ["users", "org", "salary"], "");
    assert.equal(groups.length, 3);
    assert.equal(groups[0]?.domain, "users");
    assert.equal(groups[0]?.items.length, 1);

    const filtered = groupPermissionCatalog(items, [], "salary");
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.items[0]?.code, "salary.read");
  });
});