import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  addBusinessDays,
  compareBusinessDates,
  formatBusinessDate,
  isBusinessDateOnOrAfter,
  isValidInclusiveBusinessDateRange,
  weekStart,
} from "./index";

describe("business-date", () => {
  it("compareBusinessDates ignores ambiguous date-only parsing", () => {
    assert.equal(compareBusinessDates("2027-02-05", "2027-02-04"), 1);
    assert.equal(formatBusinessDate("2027-02-05").includes("5"), true);
    assert.equal(formatBusinessDate("2027-02-05").includes("4 févr"), false);
  });

  it("weekStart returns monday", () => {
    assert.equal(weekStart("2027-02-05"), "2027-02-01");
    assert.equal(weekStart("2027-02-01"), "2027-02-01");
  });

  it("addBusinessDays shifts on UTC calendar", () => {
    assert.equal(addBusinessDays("2027-02-05", 1), "2027-02-06");
  });

  it("isBusinessDateOnOrAfter compares inclusive bounds", () => {
    assert.equal(isBusinessDateOnOrAfter("2027-02-05", "2027-02-04"), true);
    assert.equal(isBusinessDateOnOrAfter("2027-02-04", "2027-02-05"), false);
  });

  it("isValidInclusiveBusinessDateRange allows empty end", () => {
    assert.equal(isValidInclusiveBusinessDateRange("2027-02-05", ""), true);
    assert.equal(
      isValidInclusiveBusinessDateRange("2027-02-05", "2027-02-04"),
      false,
    );
    assert.equal(
      isValidInclusiveBusinessDateRange("2027-02-05", "2027-02-05"),
      true,
    );
  });
});