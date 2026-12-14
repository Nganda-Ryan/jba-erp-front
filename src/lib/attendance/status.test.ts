import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  DOMAIN_STATUS_DEFINITIONS,
  type DomainStatusCode,
} from "./status";
import { fr, type FrMessageKey } from "@/i18n/fr";

const CODES = Object.keys(DOMAIN_STATUS_DEFINITIONS) as DomainStatusCode[];

describe("domain status ERP-39", () => {
  for (const code of CODES) {
    it(`status ${code} a un libellé et une info-bulle`, () => {
      const def = DOMAIN_STATUS_DEFINITIONS[code];
      assert.ok(fr[def.labelKey as FrMessageKey].length > 0);
      assert.ok(fr[def.tooltipKey as FrMessageKey].length > 0);
      assert.ok(def.variant);
      assert.ok(def.icon);
    });
  }
});