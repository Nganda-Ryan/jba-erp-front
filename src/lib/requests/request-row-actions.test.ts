import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  canShowTeamRequestDecideActions,
  canShowTeamRequestForwardActions,
} from "@/lib/requests/request-row-actions";
import type { RequestDto } from "@/types/dto/requests/requests.dto";

function row(partial: Partial<RequestDto> = {}): RequestDto {
  return {
    id: "req-1",
    userId: "usr-1",
    type: "LEAVE",
    startDate: "2027-02-17",
    endDate: "2027-02-17",
    status: "PENDING",
    decidedByUserId: null,
    decidedAt: null,
    createdAt: "2027-02-03T00:00:00.000Z",
    updatedAt: "2027-02-03T00:00:00.000Z",
    ...partial,
  } as RequestDto;
}

describe("request-row-actions", () => {
  it("shows decide only when the API set canDecide", () => {
    assert.equal(canShowTeamRequestDecideActions(row({})), false);
    assert.equal(canShowTeamRequestDecideActions(row({ canDecide: true })), true);
    assert.equal(
      canShowTeamRequestDecideActions(row({ type: "ABSENCE", canDecide: true })),
      false,
    );
  });

  it("shows forward only when the API set canForward", () => {
    assert.equal(canShowTeamRequestForwardActions(row({})), false);
    assert.equal(canShowTeamRequestForwardActions(row({ canForward: true })), true);
    assert.equal(
      canShowTeamRequestForwardActions(row({ type: "ABSENCE", canForward: true })),
      false,
    );
  });
});
