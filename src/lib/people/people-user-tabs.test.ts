import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parsePeopleUserTab } from "./people-user-tabs";

describe("parsePeopleUserTab", () => {
  it("falls back to profile when the tab is unknown or forbidden", () => {
    assert.equal(parsePeopleUserTab("hr", false, false), "profile");
    assert.equal(parsePeopleUserTab("onboarding", false, true), "profile");
    assert.equal(parsePeopleUserTab("telegram", true, true), "profile");
  });

  it("keeps a permitted tab", () => {
    assert.equal(parsePeopleUserTab("onboarding", true, false), "onboarding");
    assert.equal(parsePeopleUserTab("hr", false, true), "hr");
  });
});
