import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { expandedSetsForLevel } from "@/lib/org-chart/chart-level";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

const TREE: OrgTreeDto = {
  departments: [
    {
      id: "d1",
      code: "TECH",
      name: "Tech",
      headUserId: null,
      headName: null,
      poles: [
        {
          id: "p1",
          code: "BE",
          name: "Backend",
          leadUserId: null,
          leadName: null,
          members: [
            {
              userId: "u1",
              fullName: "Alice",
              email: "a@x",
              roles: [],
              isActive: true,
            },
          ],
        },
      ],
    },
  ],
  unassignedMembers: [],
};

describe("expandedSetsForLevel", () => {
  it("level 1 collapses everything", () => {
    const { departmentIds, poleIds } = expandedSetsForLevel(1, TREE);
    assert.equal(departmentIds.size, 0);
    assert.equal(poleIds.size, 0);
  });

  it("level 2 opens directions only", () => {
    const { departmentIds, poleIds } = expandedSetsForLevel(2, TREE);
    assert.deepEqual([...departmentIds], ["d1"]);
    assert.equal(poleIds.size, 0);
  });

  it("level 3+ opens poles and members", () => {
    const level3 = expandedSetsForLevel(3, TREE);
    assert.deepEqual([...level3.departmentIds], ["d1"]);
    assert.deepEqual([...level3.poleIds], ["p1"]);

    const level4 = expandedSetsForLevel(4, TREE);
    assert.deepEqual([...level4.poleIds], ["p1"]);
  });
});