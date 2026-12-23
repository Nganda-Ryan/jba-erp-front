import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  resolveApiErrorBehavior,
  resolveDetailsField,
} from "./api-error-behavior";
import { ErrorCode } from "@/lib/constants/error-codes.enum";

describe("resolveApiErrorBehavior", () => {
  it("PERM_1201 rafraîchit la session", () => {
    assert.deepEqual(resolveApiErrorBehavior(ErrorCode.PERMISSION_DENIED), {
      channel: "refresh_session",
    });
  });

  it("AUTH_1004 redirige vers login", () => {
    assert.deepEqual(resolveApiErrorBehavior(ErrorCode.UNAUTHORIZED), {
      channel: "redirect_login",
    });
  });

  it("USER_1103 redirige vers login", () => {
    assert.deepEqual(resolveApiErrorBehavior(ErrorCode.USER_INACTIVE), {
      channel: "redirect_login",
    });
  });

  it("VAL_1301 avec field cible le formulaire", () => {
    assert.deepEqual(
      resolveApiErrorBehavior(ErrorCode.VALIDATION_ERROR, { field: "email" }),
      { channel: "field", field: "email" },
    );
  });

  it("PERM_1203 rafraîchit la session (ERP-38)", () => {
    assert.deepEqual(resolveApiErrorBehavior(ErrorCode.RESOURCE_FORBIDDEN), {
      channel: "refresh_session",
    });
  });
});

describe("resolveDetailsField", () => {
  it("lit details.field", () => {
    assert.equal(resolveDetailsField({ field: "poleId" }), "poleId");
  });

  it("retombe sur une seule clé métier", () => {
    assert.equal(resolveDetailsField({ departmentId: "x" }), "departmentId");
  });

  it("lit details.fields (validation Zod)", () => {
    assert.equal(
      resolveDetailsField({
        fields: { email: [{ type: "INVALID_FORMAT" }] },
      }),
      "email",
    );
  });
});