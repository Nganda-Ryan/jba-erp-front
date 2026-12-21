import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { getPermissionCopy } from "./permission-copy";
import { permissionModuleLabel } from "./module-labels";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

describe("permission copy", () => {
  it("covers every catalog permission in French and English", () => {
    const codes = Object.values(CATALOG_PERMISSION);
    for (const code of codes) {
      for (const locale of ["fr", "en"] as const) {
        const copy = getPermissionCopy(code, locale);
        assert.notEqual(copy.label, code, `${locale} label missing for ${code}`);
        assert.ok(
          copy.description.trim().length > 0,
          `${locale} description missing for ${code}`,
        );
      }
    }
  });

  it("resolves stored colon codes to API dot codes", () => {
    assert.equal(
      getPermissionCopy("policy:manage", "en").label,
      "Manage advanced access rules",
    );
    assert.equal(
      getPermissionCopy("competency_poles:read", "fr").label,
      "Consulter les pôles de compétence",
    );
  });

  it("translates module labels in both locales", () => {
    assert.equal(permissionModuleLabel("access_reviews", "fr"), "Revue des accès");
    assert.equal(permissionModuleLabel("access_reviews", "en"), "Access reviews");
    assert.equal(permissionModuleLabel("custom_module", "en"), "custom module");
  });
});
