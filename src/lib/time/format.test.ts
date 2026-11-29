import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { formatInstant } from "./format";

describe("formatInstant", () => {
  it("uses collaborator timezone, not browser default", () => {
    const iso = "2027-02-05T08:30:00.000Z";
    const douala = formatInstant(iso, "Africa/Douala");
    const paris = formatInstant(iso, "Europe/Paris");
    assert.equal(douala, "09:30");
    assert.equal(paris, "09:30");
  });
});