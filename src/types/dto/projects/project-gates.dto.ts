import type { ProjectPhaseDto } from "@/types/dto/projects/projects.dto";

export const PROJECT_GATE_TYPES = [
  "CONTRACT_SIGNED",
  "SPECS_APPROVED",
  "ACCEPTANCE_SIGNOFF",
  "GO_LIVE_SIGNOFF",
] as const;

export const GATE_ENFORCEMENT_MODES = ["STRICT_BLOCK", "WARN_ONLY"] as const;

export const PROJECT_PHASE_REQUIREMENT_CODES = [
  "CONTRACT_SIGNED",
  "SIGNED_DOCUMENT",
  "GATE_VALIDATED",
] as const;

export type ProjectGateTypeDto = (typeof PROJECT_GATE_TYPES)[number];
export type GateEnforcementModeDto = (typeof GATE_ENFORCEMENT_MODES)[number];
export type ProjectPhaseRequirementCodeDto =
  (typeof PROJECT_PHASE_REQUIREMENT_CODES)[number];

export type ProjectGateRequiredDocumentDto = {
  fileName: string;
  isSatisfied: boolean;
};

export type ProjectGateDto = {
  id: string;
  projectId: string;
  gateType: ProjectGateTypeDto;
  isValidated: boolean;
  /** True when the gate's proof document is available (the contract's for CONTRACT_SIGNED). */
  hasDocument: boolean;
  requiredDocuments: ProjectGateRequiredDocumentDto[];
  validatedByUserId: string | null;
  validatedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectPhaseRequirementDto = {
  code: ProjectPhaseRequirementCodeDto;
  satisfied: boolean;
};

export type ProjectPhaseRequirementsDto = {
  projectId: string;
  /** Same vocabulary as `project.type`; kept as a string to avoid a circular import. */
  projectType: string;
  currentPhase: ProjectPhaseDto;
  /** Immediate next phase in the journey. */
  nextPhase: ProjectPhaseDto | null;
  /** Phase the requirements describe (path step). */
  targetPhase: ProjectPhaseDto;
  isImmediateNext: boolean;
  isPastTarget: boolean;
  gateType: ProjectGateTypeDto | null;
  gate: ProjectGateDto | null;
  /**
   * System gate to confirm before leaving this step. Distinct from `gateType`,
   * which is the document target of the selected path step.
   */
  gateToValidate?: ProjectGateTypeDto | null;
  canAttachGateDocuments: boolean;
  canUploadGateDocuments: boolean;
  requirements: ProjectPhaseRequirementDto[];
  phaseGates?: Array<{
    id: string;
    name: string;
    systemCode: ProjectGateTypeDto | null;
    satisfied: boolean;
  }>;
  enforcementMode: GateEnforcementModeDto;
  /** True only when `isImmediateNext` and STRICT_BLOCK with unsatisfied requirements. */
  isBlocked: boolean;
};

export type ProjectGateWarningDto = {
  gateType: ProjectGateTypeDto | null;
  mode: "WARN_ONLY";
  message: string;
};

export type ProjectPhaseChangeBodyDto = {
  phase: ProjectPhaseDto;
};

export type ProjectPhaseChangeDto = {
  projectId: string;
  previousPhase: ProjectPhaseDto;
  phase: ProjectPhaseDto;
  warning: ProjectGateWarningDto | null;
};
