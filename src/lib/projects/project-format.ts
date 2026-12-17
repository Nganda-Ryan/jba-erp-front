import type { VariantProps } from "class-variance-authority";

import { badgeVariants } from "@/components/ui/badge";
import { t } from "@/i18n/t";
import type { ClientContractTypeDto } from "@/types/dto/contracts/contracts.dto";
import type {
  GateEnforcementModeDto,
  ProjectGateTypeDto,
  ProjectPhaseRequirementCodeDto,
} from "@/types/dto/projects/project-gates.dto";
import {
  PROJECT_PHASES,
  type ProjectHealthStatusDto,
  type ProjectMemberRoleDto,
  type ProjectMemberStatusDto,
  type ProjectPhaseDto,
  type ProjectTypeDto,
} from "@/types/dto/projects/projects.dto";

type BadgeVariant = NonNullable<VariantProps<typeof badgeVariants>["variant"]>;

/** Vocabulaire historique (français) encore présent sur d'anciennes lignes. */
const LEGACY_PROJECT_TYPES: Record<string, ProjectTypeDto> = {
  REGIE: "STAFFING",
  FORFAIT: "FIXED_PRICE",
  SAAS_INTERNE: "INTERNAL_SAAS",
};

const LEGACY_PROJECT_PHASES: Record<string, ProjectPhaseDto> = {
  PASSATION: "HANDOVER",
  CADRAGE: "FRAMING",
  CONCEPTION: "DESIGN",
  RECETTE: "ACCEPTANCE",
};

const LEGACY_PROJECT_MEMBER_ROLES: Record<string, ProjectMemberRoleDto> = {
  CHEF_PROJET: "PROJECT_MANAGER",
  REF_REGIE: "STAFFING_LEAD",
  CONSULTANT_REGIE: "STAFFING_CONSULTANT",
  ASS_PMO: "PMO_ASSISTANT",
};

const TYPE_LABELS: Record<ProjectTypeDto, string> = {
  STAFFING: "Régie",
  FIXED_PRICE: "Forfait",
  INTERNAL_SAAS: "SaaS interne",
};

const HEALTH_LABELS: Record<ProjectHealthStatusDto, string> = {
  GREEN: "Vert",
  ORANGE: "Orange",
  RED: "Rouge",
};

const HEALTH_VARIANT: Record<ProjectHealthStatusDto, BadgeVariant> = {
  GREEN: "success",
  ORANGE: "warning",
  RED: "danger",
};

const TYPE_VARIANT: Record<ProjectTypeDto, BadgeVariant> = {
  STAFFING: "info",
  FIXED_PRICE: "secondary",
  INTERNAL_SAAS: "outline",
};

const PHASE_LABELS: Record<ProjectPhaseDto, string> = {
  HANDOVER: "Passation",
  FRAMING: "Cadrage",
  DESIGN: "Conception",
  SPRINTS: "Sprints",
  ACCEPTANCE: "Recette",
  PRODUCTION: "Production",
};

const PHASE_VARIANT: Record<ProjectPhaseDto, BadgeVariant> = {
  HANDOVER: "muted",
  FRAMING: "secondary",
  DESIGN: "info",
  SPRINTS: "info",
  ACCEPTANCE: "warning",
  PRODUCTION: "success",
};

export function normalizeProjectType(type: string): ProjectTypeDto | null {
  if (type in TYPE_LABELS) return type as ProjectTypeDto;
  return LEGACY_PROJECT_TYPES[type] ?? null;
}

export function normalizeProjectPhase(phase: string): ProjectPhaseDto | null {
  if ((PROJECT_PHASES as readonly string[]).includes(phase)) {
    return phase as ProjectPhaseDto;
  }
  return LEGACY_PROJECT_PHASES[phase] ?? null;
}

export function normalizeProjectMemberRole(
  role: string,
): ProjectMemberRoleDto | null {
  if (role in LEGACY_PROJECT_MEMBER_ROLES) {
    return LEGACY_PROJECT_MEMBER_ROLES[role] ?? null;
  }
  return role as ProjectMemberRoleDto;
}

export function projectTypeLabel(type: string): string {
  const normalized = normalizeProjectType(type);
  return normalized ? TYPE_LABELS[normalized] : type;
}

export function projectTypeBadgeVariant(type: string): BadgeVariant {
  const normalized = normalizeProjectType(type);
  return normalized ? TYPE_VARIANT[normalized] : "outline";
}

export function isProjectPhase(phase: string): phase is ProjectPhaseDto {
  return (PROJECT_PHASES as readonly string[]).includes(phase);
}

export function projectPhaseLabel(phase: string): string {
  const normalized = normalizeProjectPhase(phase);
  return normalized ? PHASE_LABELS[normalized] : phase;
}

export function projectPhaseBadgeVariant(phase: string): BadgeVariant {
  const normalized = normalizeProjectPhase(phase);
  return normalized ? PHASE_VARIANT[normalized] : "outline";
}

/** Index de la phase dans le parcours ; -1 si la valeur est inconnue. */
export function projectPhaseIndex(phase: string | null): number {
  if (phase == null) return -1;
  const normalized = normalizeProjectPhase(phase);
  return normalized ? PROJECT_PHASES.indexOf(normalized) : -1;
}

/** Phase suivante du parcours, ou null pour la dernière phase (et les valeurs inconnues). */
export function projectNextPhase(phase: string | null): ProjectPhaseDto | null {
  const index = projectPhaseIndex(phase);
  if (index < 0) return null;
  return PROJECT_PHASES[index + 1] ?? null;
}

export function projectGateTypeLabel(gateType: ProjectGateTypeDto): string {
  return t(`projects.gates.type.${gateType}`, gateType);
}

export function projectPhaseRequirementLabel(
  code: ProjectPhaseRequirementCodeDto,
): string {
  return t(`projects.phasePath.requirement.${code}`, code);
}

/** Libellé métier du document attendu pour une action de phase (pas le code technique). */
export function projectPhaseRequiredDocumentLabel(
  code: ProjectPhaseRequirementCodeDto,
  gateType: ProjectGateTypeDto | null,
): string {
  if (code === "CONTRACT_SIGNED") {
    return t("projects.phasePath.document.CONTRACT_SIGNED");
  }
  if (gateType) {
    return projectGateTypeLabel(gateType);
  }
  return projectPhaseRequirementLabel(code);
}

export function gateEnforcementModeLabel(mode: GateEnforcementModeDto): string {
  return t(`projects.phasePath.enforcement.${mode}`, mode);
}

/** Contrat commercial attendu pour un type de projet (SaaS interne : aucun). */
export function contractTypeForProject(
  type: string,
): ClientContractTypeDto | undefined {
  const normalized = normalizeProjectType(type);
  if (normalized === "STAFFING") return "REGIE";
  if (normalized === "FIXED_PRICE") return "FORFAIT";
  return undefined;
}

export function projectRequiresContract(type: string): boolean {
  return normalizeProjectType(type) !== "INTERNAL_SAAS";
}

export function projectRequiresSoldDays(type: string): boolean {
  return normalizeProjectType(type) === "FIXED_PRICE";
}

export function projectRequiresClient(type: string): boolean {
  return normalizeProjectType(type) !== "INTERNAL_SAAS";
}

export function projectHealthLabel(status: ProjectHealthStatusDto): string {
  return HEALTH_LABELS[status];
}

export function projectHealthBadgeVariant(
  status: ProjectHealthStatusDto,
): BadgeVariant {
  return HEALTH_VARIANT[status];
}

export function projectMemberRoleLabel(role: string): string {
  const normalized = normalizeProjectMemberRole(role) ?? role;
  return t(`projects.members.role.${normalized}`, role);
}

const MEMBER_STATUS_VARIANT: Record<ProjectMemberStatusDto, BadgeVariant> = {
  ACTIVE: "success",
  REMOVED: "muted",
};

export function projectMemberStatusLabel(status: ProjectMemberStatusDto): string {
  return t(`projects.members.status.${status}`);
}

export function projectMemberStatusBadgeVariant(
  status: ProjectMemberStatusDto,
): BadgeVariant {
  return MEMBER_STATUS_VARIANT[status];
}

export function formatProjectDays(
  consumedDays: number,
  soldDays: number | null,
): string {
  if (soldDays == null) return String(consumedDays);
  return `${consumedDays} / ${soldDays}`;
}
