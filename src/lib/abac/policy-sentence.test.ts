import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { AuthzVocabularyDto } from "../../types/dto/authz/authz-policies.dto";
import { policySentence } from "./policy-sentence";

const vocabulary: AuthzVocabularyDto = {
  action: "leave:decide",
  attributes: [
    {
      code: "resource.user_id",
      label: "Demandeur",
      source: "resource",
      sourceLabel: "Demande",
      dataType: "STRING",
    },
    {
      code: "user.id",
      label: "Identifiant",
      source: "user",
      sourceLabel: "Utilisateur connecté",
      dataType: "STRING",
    },
  ],
  operators: [{ code: "eq", label: "est égal à", dataTypes: ["STRING"] }],
};

describe("policySentence", () => {
  it("builds a French sentence from vocabulary labels", () => {
    const sentence = policySentence(
      {
        effect: "DENY",
        conditions: [
          {
            left: "resource.user_id",
            op: "eq",
            right: { kind: "attribute", code: "user.id" },
          },
        ],
      },
      vocabulary,
      { allow: "Autoriser", deny: "Refuser", ifWord: "si", andWord: "et" },
    );
    assert.equal(
      sentence,
      "Refuser si la personne connectée est la personne qui a fait la demande",
    );
  });
});
