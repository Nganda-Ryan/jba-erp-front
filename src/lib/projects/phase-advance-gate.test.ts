import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { gateTypeToValidateOnAdvance } from "./phase-advance-gate";
import type { ProjectPhaseRequirementsDto } from "@/types/dto/projects/project-gates.dto";

function requirements(
  patch: Partial<ProjectPhaseRequirementsDto>,
): ProjectPhaseRequirementsDto {
  return {
    projectId: "prj",
    projectType: "INTERNAL_SAAS",
    currentPhase: "HANDOVER",
    nextPhase: "FRAMING",
    targetPhase: "HANDOVER",
    isImmediateNext: false,
    isPastTarget: false,
    gateType: "SPECS_APPROVED",
    gate: null,
    canAttachGateDocuments: true,
    canUploadGateDocuments: true,
    requirements: [],
    phaseGates: [],
    enforcementMode: "STRICT_BLOCK",
    isBlocked: false,
    ...patch,
  };
}

describe("gateTypeToValidateOnAdvance", () => {
  it("ne confirme aucun jalon quand l'étape n'a pas de GATE_VALIDATED", () => {
    assert.equal(
      gateTypeToValidateOnAdvance(
        requirements({
          gateType: "SPECS_APPROVED",
          gateToValidate: null,
          requirements: [],
        }),
        "FRAMING",
      ),
      null,
    );
  });

  it("utilise gateToValidate plutôt que le jalon documentaire de l'étape", () => {
    assert.equal(
      gateTypeToValidateOnAdvance(
        requirements({
          currentPhase: "FRAMING",
          nextPhase: "DESIGN",
          targetPhase: "FRAMING",
          gateType: "CONTRACT_SIGNED",
          gateToValidate: "SPECS_APPROVED",
          requirements: [
            { code: "SIGNED_DOCUMENT", satisfied: true },
            { code: "GATE_VALIDATED", satisfied: false },
          ],
        }),
        "DESIGN",
      ),
      "SPECS_APPROVED",
    );
  });

  it("sans gateToValidate, lit le jalon système du snapshot", () => {
    assert.equal(
      gateTypeToValidateOnAdvance(
        requirements({
          projectType: "FIXED_PRICE",
          currentPhase: "FRAMING",
          nextPhase: "DESIGN",
          targetPhase: "FRAMING",
          gateType: "CONTRACT_SIGNED",
          requirements: [
            { code: "SIGNED_DOCUMENT", satisfied: true },
            { code: "GATE_VALIDATED", satisfied: false },
          ],
          phaseGates: [
            {
              id: "pg",
              name: "Spécifications approuvées",
              systemCode: "SPECS_APPROVED",
              satisfied: false,
            },
          ],
        }),
        "DESIGN",
      ),
      "SPECS_APPROVED",
    );
  });

  it("sans gateToValidate ni snapshot, prend le jalon d'entrée de la phase suivante", () => {
    assert.equal(
      gateTypeToValidateOnAdvance(
        requirements({
          currentPhase: "ACCEPTANCE",
          nextPhase: "PRODUCTION",
          targetPhase: "ACCEPTANCE",
          gateType: "ACCEPTANCE_SIGNOFF",
          requirements: [
            { code: "SIGNED_DOCUMENT", satisfied: true },
            { code: "GATE_VALIDATED", satisfied: false },
          ],
        }),
        "PRODUCTION",
      ),
      "ACCEPTANCE_SIGNOFF",
    );
  });
});
