import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { hasAnyRole } from "@/lib/rbac/access";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import { ROLE } from "@/lib/rbac/roles";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

const devAssignments: RoleAssignmentSummaryDto[] = [
  {
    roleCode: ROLE.DEV,
    scopeType: "GLOBAL",
    scopeId: null,
    isDelegate: false,
  },
];

const dualAssignments: RoleAssignmentSummaryDto[] = [
  {
    roleCode: ROLE.CHEF_PROJET,
    scopeType: "GLOBAL",
    scopeId: null,
    isDelegate: false,
  },
  {
    roleCode: ROLE.LEAD_COMP,
    scopeType: "GLOBAL",
    scopeId: null,
    isDelegate: false,
  },
];

describe("hasAnyRole ERP-38", () => {
  it("matcher * ouvre le self-service sans casquette en cookie", () => {
    assert.equal(
      hasAnyRole([], [], ROUTE_ACCESS.attendanceSelf),
      true,
    );
  });

  it("DEV ne passe pas la garde présence équipe", () => {
    assert.equal(
      hasAnyRole(devAssignments, [ROLE.DEV], ROUTE_ACCESS.attendanceTeam),
      false,
    );
  });

  it("cumul CHEF_PROJET + LEAD_COMP ouvre la validation timesheets", () => {
    assert.equal(
      hasAnyRole(
        dualAssignments,
        [ROLE.CHEF_PROJET, ROLE.LEAD_COMP],
        ROUTE_ACCESS.timesheetsReview,
      ),
      true,
    );
  });

  it("délégation LEAD_COMP compte pour présence équipe", () => {
    const delegated: RoleAssignmentSummaryDto[] = [
      {
        roleCode: ROLE.LEAD_COMP,
        scopeType: "GLOBAL",
        scopeId: null,
        isDelegate: true,
      },
    ];
    assert.equal(
      hasAnyRole(delegated, [ROLE.LEAD_COMP], ROUTE_ACCESS.attendanceTeam),
      true,
    );
  });

  it("ASS_ADMIN ouvre admin accès et revue mensuelle", () => {
    const admin: RoleAssignmentSummaryDto[] = [
      {
        roleCode: ROLE.ASS_ADMIN,
        scopeType: "GLOBAL",
        scopeId: null,
        isDelegate: false,
      },
    ];
    assert.equal(hasAnyRole(admin, [], ROUTE_ACCESS.adminAccess), true);
    assert.equal(hasAnyRole(admin, [], ROUTE_ACCESS.adminAccessReview), true);
  });

  it("RESP_DIR scopé PMO matche le matcher direction", () => {
    const resp: RoleAssignmentSummaryDto[] = [
      {
        roleCode: ROLE.RESP_DIR,
        scopeType: "DEPARTMENT",
        scopeId: "dept_projects_pmo",
        isDelegate: false,
        directionCode: "PROJECTS_PMO",
      },
    ];
    assert.equal(
      hasAnyRole(resp, [], ROUTE_ACCESS.timesheetsReview),
      true,
    );
  });
});

describe("ROUTE_ACCESS", () => {
  it("expose les clés attendues du ticket", () => {
    const keys = Object.keys(ROUTE_ACCESS);
    assert.ok(keys.includes("attendanceTeam"));
    assert.ok(keys.includes("timesheetsMonitoring"));
    assert.ok(keys.includes("adminSchedules"));
    assert.ok(keys.includes("timePunchKiosk"));
  });
});