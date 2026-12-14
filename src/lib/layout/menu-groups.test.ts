import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { isLeafActive } from "@/lib/layout/menu-groups";

describe("isLeafActive", () => {
  const hrefs = ["/time/me", "/time/team", "/projects", "/projects/tasks"];

  it("matches an exact path", () => {
    assert.equal(isLeafActive("/time/me", "/time/me", hrefs), true);
  });

  it("does not treat a sibling nested path as the parent leaf", () => {
    assert.equal(isLeafActive("/time/team", "/time/me", hrefs), false);
    assert.equal(isLeafActive("/projects/tasks", "/projects", hrefs), false);
  });

  it("keeps nested resource paths on the list leaf", () => {
    assert.equal(
      isLeafActive("/people/user-1", "/people", ["/people", "/dashboard"]),
      true,
    );
  });
});
