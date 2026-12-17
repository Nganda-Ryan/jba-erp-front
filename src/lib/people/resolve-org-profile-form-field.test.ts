import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { resolveOrgProfileFormField } from "./resolve-org-profile-form-field";

describe("resolveOrgProfileFormField", () => {
  it("mappe USER_1111 vers poleId via details", () => {
    const field = resolveOrgProfileFormField({
      error: true,
      code: ErrorCode.INVALID_ORG_RELATION,
      detail: null,
      data: null,
      details: { field: "poleId" },
    });
    assert.equal(field, "poleId");
  });
});