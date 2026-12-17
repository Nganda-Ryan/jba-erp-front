import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { filterOrgTree } from "@/lib/org-chart/filter-org-tree";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

const fixture: OrgTreeDto = {
  departments: [
    {
      id: "dept-tech",
      code: "TECH",
      name: "Direction Technique",
      headUserId: null,
      headName: null,
      poles: [
        {
          id: "pole-back",
          code: "BACK",
          name: "Back-end",
          leadUserId: "lead-1",
          leadName: "Lead Un",
          members: [
            {
              userId: "u1",
              fullName: "Alice Dev",
              email: "a@example.com",
              isActive: true,
              roles: ["DEV"],
            },
            {
              userId: "u2",
              fullName: "Bob Inactif",
              email: "b@example.com",
              isActive: false,
              roles: [],
            },
          ],
        },
        {
          id: "pole-front",
          code: "FRONT",
          name: "Front-end",
          leadUserId: null,
          leadName: null,
          members: [],
        },
      ],
    },
  ],
  unassignedMembers: [
    {
      userId: "u3",
      fullName: "Sans pôle",
      email: "s@example.com",
      isActive: true,
      roles: [],
    },
  ],
};

describe("filterOrgTree", () => {
  it("masque les inactifs par défaut", () => {
    const res = filterOrgTree(fixture, "", false);
    const back = res.tree.departments[0]?.poles.find((p) => p.id === "pole-back");
    assert.equal(back?.members.length, 1);
    assert.equal(back?.members[0]?.userId, "u1");
  });

  it("affiche les inactifs si demandé", () => {
    const res = filterOrgTree(fixture, "", true);
    const back = res.tree.departments[0]?.poles.find((p) => p.id === "pole-back");
    assert.equal(back?.members.length, 2);
  });

  it("recherche back ouvre la branche et surligne", () => {
    const res = filterOrgTree(fixture, "back", false);
    assert.equal(res.isEmpty, false);
    assert.ok(res.expandedDepartmentIds.has("dept-tech"));
    assert.ok(res.expandedPoleIds.has("pole-back"));
    assert.ok(res.highlightPoleIds.has("pole-back"));
    assert.ok(res.highlightMemberIds.has("u1"));
  });

  it("recherche par nom de collaborateur ouvre le pôle", () => {
    const res = filterOrgTree(fixture, "alice", false);
    assert.equal(res.isEmpty, false);
    assert.ok(res.expandedDepartmentIds.has("dept-tech"));
    assert.ok(res.expandedPoleIds.has("pole-back"));
    assert.ok(res.highlightMemberIds.has("u1"));
  });

  it("recherche par direction conserve les membres du pôle", () => {
    const res = filterOrgTree(fixture, "technique", false);
    const back = res.tree.departments[0]?.poles.find((p) => p.id === "pole-back");
    assert.equal(back?.members.length, 1);
    assert.equal(back?.members[0]?.userId, "u1");
    assert.ok(res.expandedDepartmentIds.has("dept-tech"));
    assert.ok(res.expandedPoleIds.has("pole-back"));
  });

  it("recherche sans résultat", () => {
    const res = filterOrgTree(fixture, "zzzzz", false);
    assert.equal(res.isEmpty, true);
  });
});