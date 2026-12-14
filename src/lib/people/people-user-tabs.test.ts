import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parsePeopleUserTab } from "./people-user-tabs";

describe("parsePeopleUserTab", () => {
  it("falls back to profile when the tab is unknown or forbidden", () => {
    assert.equal(parsePeopleUserTab("hr", false, false, false), "profile");
    assert.equal(parsePeopleUserTab("onboarding", false, true, true), "profile");
    assert.equal(parsePeopleUserTab("telegram", true, true, false), "profile");
  });

  it("keeps a permitted tab", () => {
    assert.equal(parsePeopleUserTab("onboarding", true, false, false), "onboarding");
    assert.equal(parsePeopleUserTab("hr", false, true, false), "hr");
    assert.equal(parsePeopleUserTab("telegram", false, false, true), "telegram");
  });
});
