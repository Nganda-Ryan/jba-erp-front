import type {
  ProjectGateTypeDto,
  ProjectPhaseRequirementsDto,
} from "@/types/dto/projects/project-gates.dto";
import type { ProjectPhaseDto } from "@/types/dto/projects/projects.dto";

/** Entry gate of the next phase, used only when the API omits `gateToValidate`. */
const PHASE_ENTRY_GATE: Partial<Record<ProjectPhaseDto, ProjectGateTypeDto>> = {
  FRAMING: "CONTRACT_SIGNED",
  DESIGN: "SPECS_APPROVED",
  PRODUCTION: "ACCEPTANCE_SIGNOFF",
};

/**
 * Gate to confirm before advancing. Never uses the path-step document gate:
 * that target can differ from the gate the next phase actually requires.
 */
export function gateTypeToValidateOnAdvance(
  requirements: ProjectPhaseRequirementsDto,
  nextPhase: ProjectPhaseDto,
): ProjectGateTypeDto | null {
  const pending = requirements.requirements.some(
    (requirement) =>
      requirement.code === "GATE_VALIDATED" && !requirement.satisfied,
  );
  if (!pending) return null;

  if (requirements.gateToValidate !== undefined) {
    return requirements.gateToValidate;
  }

  if (requirements.requirements.some((requirement) => requirement.code === "CONTRACT_SIGNED")) {
    return "CONTRACT_SIGNED";
  }

  const snapshotGate = (requirements.phaseGates ?? []).find(
    (gate) => gate.systemCode != null && !gate.satisfied,
  );
  if (snapshotGate?.systemCode) return snapshotGate.systemCode;

  return PHASE_ENTRY_GATE[nextPhase] ?? null;
}
