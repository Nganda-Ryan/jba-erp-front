import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { accessTeamIssuer } from "./access-team-issuer";

describe("accessTeamIssuer", () => {
  it("adds https when the team domain has no scheme", () => {
    assert.equal(accessTeamIssuer("jba.cloudflareaccess.com"), "https://jba.cloudflareaccess.com");
  });

  it("strips a trailing slash", () => {
    assert.equal(
      accessTeamIssuer("https://jba.cloudflareaccess.com/"),
      "https://jba.cloudflareaccess.com",
    );
  });
});
