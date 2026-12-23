import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getApiErrorMessage } from "./api-error-message";
import { ErrorCode } from "@/lib/constants/error-codes.enum";
import { fr } from "@/i18n/fr";

describe("getApiErrorMessage", () => {
  for (const code of Object.values(ErrorCode)) {
    it(`mappe ${code}`, () => {
      const message = getApiErrorMessage({ code, detail: code });
      assert.notEqual(message, "x");
      assert.ok(message.length > 0);
    });
  }

  it("code inconnu → générique", () => {
    const message = getApiErrorMessage({
      code: "UNKNOWN_9999",
      detail: "Worker said something",
    });
    assert.equal(message, fr["errors.generic"]);
  });

  it("403 HTTP → PERM_1201", () => {
    assert.equal(
      getApiErrorMessage({ code: "403", detail: "" }),
      fr["errors.PERM_1201"],
    );
  });

  it("SYS_2101 avec repli métier → repli (pas message interne)", () => {
    assert.equal(
      getApiErrorMessage(
        { code: ErrorCode.INTERNAL_SERVER_ERROR, detail: ErrorCode.INTERNAL_SERVER_ERROR },
        fr["errors.login"],
      ),
      fr["errors.login"],
    );
  });

  it("SYS_2101 sans repli métier → message catalogue", () => {
    assert.equal(
      getApiErrorMessage({
        code: ErrorCode.INTERNAL_SERVER_ERROR,
        detail: ErrorCode.INTERNAL_SERVER_ERROR,
      }),
      fr["errors.SYS_2101"],
    );
  });

  it("VAL_1301 fichier MIME → message type autorisé", () => {
    assert.equal(
      getApiErrorMessage({
        code: ErrorCode.VALIDATION_ERROR,
        detail: "VAL_1301",
        details: { field: "file", reason: "MIME_CONTENT_MISMATCH" },
      }),
      fr["errors.upload.unsupportedType"],
    );
  });
});