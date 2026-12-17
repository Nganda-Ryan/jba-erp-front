import { ROLE_CODES, type RoleCode } from "@/lib/rbac/role-codes";

/** Codes de rôles ERP-38 (alignés seeds core-api). */
export const ROLE = {
  GERANT: "GERANT",
  RESP_DIR: "RESP_DIR",
  LEAD_COMP: "LEAD_COMP",
  CHEF_PROJET: "CHEF_PROJET",
  REF_REGIE: "REF_REGIE",
  ASS_PMO: "ASS_PMO",
  DEV: "DEV",
  CONSULTANT_REGIE: "CONSULTANT_REGIE",
  CHARGE_AFF: "CHARGE_AFF",
  AVANT_VENTE: "AVANT_VENTE",
  APRES_VENTE: "APRES_VENTE",
  MARKETING: "MARKETING",
  ASS_ADMIN: "ASS_ADMIN",
  TRESO_COMPTA: "TRESO_COMPTA",
  DAF: "DAF",
  SYS_ADMIN: "SYS_ADMIN",
} as const satisfies Record<string, RoleCode>;

export type { RoleCode };

export const ROLE_LABELS: Record<string, string> = {
  [ROLE.GERANT]: "Gérant",
  [ROLE.RESP_DIR]: "Responsable de direction",
  [ROLE.LEAD_COMP]: "Lead de compétence",
  [ROLE.CHEF_PROJET]: "Chef de projet",
  [ROLE.REF_REGIE]: "Référent régie",
  [ROLE.ASS_PMO]: "Assistant PMO",
  [ROLE.DEV]: "Développeur / testeur / data",
  [ROLE.CONSULTANT_REGIE]: "Consultant en régie",
  [ROLE.CHARGE_AFF]: "Chargé d’affaires",
  [ROLE.AVANT_VENTE]: "Avant-vente",
  [ROLE.APRES_VENTE]: "Après-vente",
  [ROLE.MARKETING]: "Marketing et événements",
  [ROLE.ASS_ADMIN]: "Assistant(e) administratif(ve)",
  [ROLE.TRESO_COMPTA]: "Trésorerie et comptabilité",
  [ROLE.DAF]: "Direction administrative et financière",
  [ROLE.SYS_ADMIN]: "Administrateur système",
  CTO: "CTO",
};

export const USER_WRITE_ROLES: readonly RoleCode[] = [
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
  ROLE.ASS_ADMIN,
];

export const USER_ACCOUNT_ADMIN_ROLES: readonly RoleCode[] = [ROLE.SYS_ADMIN];

/** @deprecated Use `DASHBOARD_ACCESS_ROLES` (aligné registre mensuel org). */
export const PILOTAGE_ROLES: readonly RoleCode[] = [ROLE.GERANT];

export const DASHBOARD_ACCESS_ROLES: readonly RoleCode[] = [
  ROLE.ASS_ADMIN,
  ROLE.GERANT,
  ROLE.SYS_ADMIN,
  ROLE.RESP_DIR,
];

export const DEPARTMENT_WRITE_ROLES: readonly RoleCode[] = [
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
];

export const POLE_WRITE_ROLES: readonly RoleCode[] = [
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
];

export const ALL_ROLE_CODES: RoleCode[] = [...ROLE_CODES];

export function hasRole(roles: readonly string[], key: string): boolean {
  return roles.includes(key);
}

export function hasEveryRole(
  roles: readonly string[],
  keys: readonly string[],
): boolean {
  return keys.every((k) => roles.includes(k));
}

export function hasSomeRole(
  roles: readonly string[],
  keys: readonly string[],
): boolean {
  return keys.some((k) => roles.includes(k));
}

export function roleLabel(code: string): string {
  return ROLE_LABELS[code] ?? code;
}