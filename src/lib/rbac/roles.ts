/** Codes de rôles seedés dans core-api (migration 0001). */
export const ROLE = {
  GERANT: "GERANT",
  SYS_ADMIN: "SYS_ADMIN",
  LEAD_COMP: "LEAD_COMP",
  ASS_ADMIN: "ASS_ADMIN",
  CTO: "CTO",
  CHEF_PROJET: "CHEF_PROJET",
  DEV: "DEV",
} as const;

export type RoleCode = (typeof ROLE)[keyof typeof ROLE];

export const ROLE_LABELS: Record<string, string> = {
  [ROLE.GERANT]: "Gérant / Directeur général",
  [ROLE.SYS_ADMIN]: "Administrateur système",
  [ROLE.LEAD_COMP]: "Lead de compétence",
  [ROLE.ASS_ADMIN]: "Assistant(e) administratif(ve)",
  [ROLE.CTO]: "CTO",
  [ROLE.CHEF_PROJET]: "Chef de projet",
  [ROLE.DEV]: "Développeur",
};

/** Aligné sur `USER_WRITE_ROLES` du worker (liste / création / statut). */
export const USER_WRITE_ROLES: readonly RoleCode[] = [
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
  ROLE.ASS_ADMIN,
];

/** Création de compte et activation / désactivation (ERP-60). */
export const USER_ACCOUNT_ADMIN_ROLES: readonly RoleCode[] = [ROLE.SYS_ADMIN];

export const PILOTAGE_ROLES: readonly RoleCode[] = [ROLE.GERANT];

/** Création, modification et suppression des directions. */
export const DEPARTMENT_WRITE_ROLES: readonly RoleCode[] = [
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
];

/** Création, modification et suppression des pôles. */
export const POLE_WRITE_ROLES: readonly RoleCode[] = [
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
];

export const ALL_ROLE_CODES: RoleCode[] = Object.values(ROLE);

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
