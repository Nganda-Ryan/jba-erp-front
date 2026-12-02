import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { MenuItem } from "@/config/menus/types";
import { filterMenuByRoles } from "@/lib/rbac/filter-menu-by-roles";

const menu: MenuItem[] = [
  {
    label: "Temps",
    href: "/time/me",
    children: [
      { label: "Mon temps", href: "/time/me" },
      {
        label: "Temps de l’équipe",
        href: "/time/team",
        requiredRolesAny: ["LEAD_COMP"],
      },
    ],
  },
];

describe("filterMenuByRoles", () => {
  it("collapses a parent with a single visible child into a direct link", () => {
    const filtered = filterMenuByRoles(menu, ["DEV"]);
    assert.equal(filtered.length, 1);
    assert.equal(filtered[0]?.label, "Temps");
    assert.equal(filtered[0]?.href, "/time/me");
    assert.equal(filtered[0]?.children, undefined);
  });

  it("keeps a submenu when two children remain", () => {
    const filtered = filterMenuByRoles(menu, ["LEAD_COMP"]);
    assert.equal(filtered[0]?.children?.length, 2);
  });
});
