import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canAccessTeamRequests,
  canAccessTeamTimesheetsTab,
  canAccessTimeTeamPage,
  type EffectivePermissionLike,
} from "@/lib/requests/team-requests-access";
import { ROLE } from "@/lib/rbac/roles";
import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

function global(code: string): EffectivePermissionLike {
  return { code, scopeType: "global", scopeId: null };
}

function department(code: string): EffectivePermissionLike {
  return { code, scopeType: "department", scopeId: "dep-1" };
}

describe("team-requests-access", () => {
  it("denies team requests tab without N-1 or global catalogue leave permission", () => {
    assert.equal(canAccessTeamRequests([], []), false);
    assert.equal(
      canAccessTeamRequests([department("leave_requests:read")], []),
      false,
    );
  });

  it("allows team requests tab for N+1 with direct reports", () => {
    assert.equal(canAccessTeamRequests([], ["usr-1"]), true);
  });

  it("allows team requests tab with global leave write only", () => {
    assert.equal(canAccessTeamRequests([global("leave_requests:read")], []), false);
    assert.equal(canAccessTeamRequests([global("leave_requests:write")], []), true);
  });

  it("hides time team page when no tab applies", () => {
    assert.equal(canAccessTimeTeamPage([department("timesheets:read")], []), false);
    assert.equal(canAccessTimeTeamPage([global("attendance:write")], []), false);
    assert.equal(
      canAccessTimeTeamPage([global("attendance.n1.validate")], []),
      true,
    );
  });

  it("hides team timesheets for DEV even with global timesheets.read", () => {
    const assignments: RoleAssignmentSummaryDto[] = [
      {
        roleCode: ROLE.DEV,
        scopeType: "GLOBAL",
        scopeId: null,
        isDelegate: false,
      },
    ];
    assert.equal(canAccessTeamTimesheetsTab(assignments, [ROLE.DEV]), false);
    assert.equal(
      canAccessTimeTeamPage(
        [global("timesheets:read"), global("timesheets:write")],
        [],
        assignments,
        [ROLE.DEV],
      ),
      false,
    );
  });

  it("shows team timesheets for lead competence", () => {
    const assignments: RoleAssignmentSummaryDto[] = [
      {
        roleCode: ROLE.LEAD_COMP,
        scopeType: "GLOBAL",
        scopeId: null,
        isDelegate: false,
      },
    ];
    assert.equal(canAccessTeamTimesheetsTab(assignments, [ROLE.LEAD_COMP]), true);
    assert.equal(
      canAccessTimeTeamPage([], [], assignments, [ROLE.LEAD_COMP]),
      true,
    );
  });
});