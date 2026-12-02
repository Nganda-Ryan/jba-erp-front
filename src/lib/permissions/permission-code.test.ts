import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isSamePermissionCode, toApiPermissionCode } from "./permission-code";

describe("permission-code", () => {
  it("maps colon storage codes to API dot codes", () => {
    assert.equal(toApiPermissionCode("policy:manage"), "policy.manage");
    assert.equal(toApiPermissionCode("competency_poles:read"), "poles.read");
    assert.equal(toApiPermissionCode("directory.read"), "directory.read");
  });

  it("matches held API codes against catalogue colon codes", () => {
    assert.equal(isSamePermissionCode("policy.manage", "policy:manage"), true);
    assert.equal(isSamePermissionCode("salary.read", "salary:read"), true);
    assert.equal(isSamePermissionCode("users.write", "roles:write"), false);
  });
});