import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isAccountEmailFormatValid } from "./account-email";

describe("isAccountEmailFormatValid", () => {
  it("accepts a standard address", () => {
    assert.equal(isAccountEmailFormatValid("ada@jba.test"), true);
  });

  it("rejects a domain without a public suffix", () => {
    assert.equal(isAccountEmailFormatValid("qa@yopmail"), false);
  });

  it("rejects an empty value", () => {
    assert.equal(isAccountEmailFormatValid("   "), false);
  });
});