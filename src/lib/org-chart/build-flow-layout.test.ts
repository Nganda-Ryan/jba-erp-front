import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { buildOrgIndex } from "@/lib/org-chart/build-org-index";
import { buildOrgFlowGraph } from "@/lib/org-chart/build-flow-layout";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

const tree: OrgTreeDto = {
  departments: [
    {
      id: "dept-tech",
      code: "TECH",
      name: "Direction Technique",
      headUserId: "u1",
      poles: [
        {
          id: "pole-back",
          code: "BACK",
          name: "Back-end",
          leadUserId: "u1",
          members: [
            {
              userId: "u1",
              fullName: "Alice Dev",
              email: "a@example.com",
              isActive: true,
              leadUserId: "u1",
              pmUserId: null,
              roles: ["DEV"],
            },
          ],
        },
        {
          id: "pole-front",
          code: "FRONT",
          name: "Front-end",
          leadUserId: null,
          members: [],
        },
      ],
    },
  ],
  unassignedMembers: [
    {
      userId: "u9",
      fullName: "Sam Libre",
      email: "s@example.com",
      isActive: true,
      leadUserId: null,
      pmUserId: null,
      roles: [],
    },
  ],
};

const index = buildOrgIndex(tree);

describe("buildOrgFlowGraph", () => {
  it("ne montre que la direction quand elle est repliée", () => {
    const graph = buildOrgFlowGraph({
      tree,
      index,
      expandedDepartmentIds: new Set(),
      expandedPoleIds: new Set(),
      highlightDepartmentIds: new Set(),
      highlightPoleIds: new Set(),
      highlightMemberIds: new Set(),
      selectedMemberId: null,
      unassignedLabel: "Sans pôle",
    });

    assert.deepEqual(
      graph.nodes.map((node) => node.id),
      ["department:dept-tech", "unassigned", "member:u9"],
    );
    assert.equal(graph.edges.length, 1);
    assert.equal(graph.edges[0]?.source, "unassigned");
  });

  it("aligne les pôles sous la direction dépliée", () => {
    const graph = buildOrgFlowGraph({
      tree,
      index,
      expandedDepartmentIds: new Set(["dept-tech"]),
      expandedPoleIds: new Set(["pole-back"]),
      highlightDepartmentIds: new Set(),
      highlightPoleIds: new Set(),
      highlightMemberIds: new Set(),
      selectedMemberId: "u1",
      unassignedLabel: "Sans pôle",
    });

    const back = graph.nodes.find((node) => node.id === "pole:pole-back");
    const front = graph.nodes.find((node) => node.id === "pole:pole-front");
    const member = graph.nodes.find((node) => node.id === "member:u1");
    assert.ok(back && front && member);
    assert.ok(front.position.x > back.position.x + (back.width ?? 0));
    assert.ok(member.position.y > back.position.y);
    assert.equal(member.type === "member" && member.data.selected, true);
    assert.equal(member.type === "member" && member.data.isPoleLead, true);
    assert.ok(graph.edges.some((edge) => edge.source === "department:dept-tech" && edge.target === "pole:pole-back"));
    assert.equal(
      graph.edges.some((edge) => edge.target === "member:u1" && edge.source === "pole:pole-front"),
      false,
    );
  });
});
