import { PROJECT_GATE_TYPES } from "@/types/dto/projects/project-gates.dto";

/** Catalogue `attachment_entity_types` (codes API = entité métier). */
export const ATTACHMENT_ENTITY_TYPE_ORG_PROFILE = "ORG_PROFILE" as const;
export const ATTACHMENT_ENTITY_TYPE_EMPLOYEE_CONTRACT = "EMPLOYEE_CONTRACT" as const;
/** Client commercial contract (`contracts` table). Not used on the project detail « Documents » card. */
export const ATTACHMENT_ENTITY_TYPE_CONTRACT = "CONTRACT" as const;
/** General project files (fiche projet → carte Documents). `entityId` = `projects.id`. */
export const ATTACHMENT_ENTITY_TYPE_PROJECT = "PROJECT" as const;
/** Task documents (`entityId` = `tasks.id`). Assignee and project managers may upload. */
export const ATTACHMENT_ENTITY_TYPE_TASK = "TASK" as const;
/** Pole-shared documents (`entityId` = `competency_poles.id`). Lead or `poles.write` manages; members read. */
export const ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE = "COMPETENCY_POLE" as const;
/** Absence justification (`entityId` = `leave_remote_requests.id`, type ABSENCE). */
export const ATTACHMENT_ENTITY_TYPE_ABSENCE = "ABSENCE" as const;
/** Expense line receipts (`entityId` = `expenses.id`). */
export const ATTACHMENT_ENTITY_TYPE_EXPENSE = "EXPENSE" as const;
/** Expense document settlement proof (`entityId` = `expense_documents.id`). */
export const ATTACHMENT_ENTITY_TYPE_EXPENSE_DOCUMENT = "EXPENSE_DOCUMENT" as const;
export const ABSENCE_JUSTIFICATION_ATTACHMENT_FILE_NAME = "JUSTIFICATION" as const;
/** One attachment entity type per project gate: `PROJECT_GATE.<GATE_TYPE>`. */
export const ATTACHMENT_ENTITY_TYPE_PROJECT_GATE_PREFIX = "PROJECT_GATE." as const;
/** Custom phase-gate document. `entityId` is the snapshot row, `fileName` is the gate name. */
export const ATTACHMENT_ENTITY_TYPE_PROJECT_PHASE_GATE = "PROJECT_PHASE_GATE" as const;

export function projectGateAttachmentEntityType(gateType: string): string {
  return `${ATTACHMENT_ENTITY_TYPE_PROJECT_GATE_PREFIX}${gateType}`;
}

/** `entityType` values for {@link projectGateAttachmentEntityType}; gate rows use `entityId` = `project_gates.id`. */
export const PROJECT_GATE_ATTACHMENT_ENTITY_TYPES = PROJECT_GATE_TYPES.map(
  (gateType) => projectGateAttachmentEntityType(gateType),
);

/**
 * Libellés optionnels pour d’anciens noms logiques (migration PROJECT_* → PROJECT).
 * Les nouveaux uploads utilisent un `fileName` libre saisi par l’utilisateur.
 */
export const LEGACY_PROJECT_FILE_NAME_LABEL_KEYS: Record<string, string> = {
  CONTRACT: "projects.documents.contractTitle",
  ONBOARDING: "projects.documents.onboardingTitle",
  SPECS: "projects.documents.specsTitle",
  PV_RECETTE: "projects.documents.pvRecetteTitle",
  PV_MEP: "projects.documents.pvMepTitle",
};

/** Entity types : un champ « nom du document » (`fileName` libre), pas de catégorie catalogue. */
export const ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE = [
  ATTACHMENT_ENTITY_TYPE_ORG_PROFILE,
  ATTACHMENT_ENTITY_TYPE_EMPLOYEE_CONTRACT,
  ATTACHMENT_ENTITY_TYPE_PROJECT,
  ATTACHMENT_ENTITY_TYPE_TASK,
  ATTACHMENT_ENTITY_TYPE_COMPETENCY_POLE,
  ATTACHMENT_ENTITY_TYPE_EXPENSE,
  ATTACHMENT_ENTITY_TYPE_EXPENSE_DOCUMENT,
] as const;

/** Domain attachments use the entity policy, not `storage.*`. */
export function usesDomainAttachmentAccess(entityType: string): boolean {
  if (entityType.startsWith(ATTACHMENT_ENTITY_TYPE_PROJECT_GATE_PREFIX)) {
    return true;
  }
  if (entityType === ATTACHMENT_ENTITY_TYPE_ABSENCE) return true;
  if (entityType === ATTACHMENT_ENTITY_TYPE_PROJECT_PHASE_GATE) return true;
  return (ATTACHMENT_ENTITY_TYPES_WITHOUT_DOCUMENT_TYPE as readonly string[]).includes(
    entityType,
  );
}