import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { resolveOrgProfileFormField } from "./resolve-org-profile-form-field";

describe("resolveOrgProfileFormField", () => {
  it("mappe USER_1111 vers leadUserId via details", () => {
    const field = resolveOrgProfileFormField({
      error: true,
      code: ErrorCode.INVALID_ORG_RELATION,
      detail: null,
      data: null,
      details: { leadUserId: "x" },
    });
    assert.equal(field, "leadUserId");
  });

  it("mappe USER_1111 vers pmUserId via rule", () => {
    const field = resolveOrgProfileFormField({
      error: true,
      code: ErrorCode.INVALID_ORG_RELATION,
      detail: null,
      data: null,
      details: { rule: "pmUserId" },
    });
    assert.equal(field, "pmUserId");
  });
});