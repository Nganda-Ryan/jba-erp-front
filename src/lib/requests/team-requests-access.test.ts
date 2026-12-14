import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canAccessTeamRequests,
  canAccessTimeTeamPage,
  type EffectivePermissionLike,
} from "@/lib/requests/team-requests-access";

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
    assert.equal(
      canAccessTimeTeamPage([global("attendance:write")], []),
      true,
    );
  });
});