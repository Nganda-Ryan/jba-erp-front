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

const none = { isProjectManager: false, isPoleLead: false };

describe("team-requests-access", () => {
  it("denies team requests tab without holder flags or global leave read", () => {
    assert.equal(canAccessTeamRequests([], none), false);
    assert.equal(
      canAccessTeamRequests([department("leave_requests:read")], none),
      false,
    );
  });

  it("allows team requests tab for a project manager or pole lead", () => {
    assert.equal(
      canAccessTeamRequests([], { isProjectManager: true, isPoleLead: false }),
      true,
    );
    assert.equal(
      canAccessTeamRequests([], { isProjectManager: false, isPoleLead: true }),
      true,
    );
  });

  it("allows team requests tab with global leave read, not write alone", () => {
    assert.equal(canAccessTeamRequests([global("leave_requests:write")], none), false);
    assert.equal(canAccessTeamRequests([global("leave_requests:read")], none), true);
  });

  it("hides time team page when no tab applies", () => {
    assert.equal(canAccessTimeTeamPage([department("timesheets:read")], none), false);
    assert.equal(canAccessTimeTeamPage([global("attendance:write")], none), false);
    assert.equal(
      canAccessTimeTeamPage([global("attendance.n1.validate")], none),
      true,
    );
  });

  it("allows team timesheets for DEV with global timesheets.read", () => {
    const assignments: RoleAssignmentSummaryDto[] = [
      {
        roleCode: ROLE.DEV,
        scopeType: "GLOBAL",
        scopeId: null,
        isDelegate: false,
      },
    ];
    assert.equal(canAccessTeamTimesheetsTab(assignments, [ROLE.DEV]), false);
    assert.equal(canAccessTeamTimesheetsTab(assignments, [ROLE.DEV], true), true);
    assert.equal(
      canAccessTeamTimesheetsTab(assignments, [ROLE.DEV], false, [
        global("timesheets.read"),
      ]),
      true,
    );
    assert.equal(
      canAccessTimeTeamPage(
        [global("timesheets:read"), global("timesheets:write")],
        none,
        assignments,
        [ROLE.DEV],
      ),
      true,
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
      canAccessTimeTeamPage([], none, assignments, [ROLE.LEAD_COMP]),
      true,
    );
  });
});
