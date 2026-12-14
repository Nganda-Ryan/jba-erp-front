/** Miroir `@jba/shared-contracts` (ERP-38). */
export const ROLE_CODES = [
  "GERANT",
  "RESP_DIR",
  "LEAD_COMP",
  "CHEF_PROJET",
  "REF_REGIE",
  "ASS_PMO",
  "DEV",
  "CONSULTANT_REGIE",
  "CHARGE_AFF",
  "AVANT_VENTE",
  "APRES_VENTE",
  "MARKETING",
  "ASS_ADMIN",
  "TRESO_COMPTA",
  "DAF",
  "SYS_ADMIN",
] as const;

export type RoleCode = (typeof ROLE_CODES)[number];

export const DEPARTMENT_DIRECTION_CODES = [
  "BUSINESS_DEV",
  "PROJECTS_PMO",
  "TECHNICAL",
  "ADMIN_FINANCE",
] as const;

export type DepartmentDirectionCode = (typeof DEPARTMENT_DIRECTION_CODES)[number];