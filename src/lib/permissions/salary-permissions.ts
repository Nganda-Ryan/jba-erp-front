import { ROLE } from "@/lib/rbac/roles";

/** Rôles autorisés à porter des permissions salaire/paie (aligné core-api). */
const SALARY_PERMISSION_ROLE_CODES = new Set<string>([
  ROLE.SYS_ADMIN,
  ROLE.GERANT,
  "DAF",
]);

export function canAssignSalaryPermissions(roleCode: string): boolean {
  return SALARY_PERMISSION_ROLE_CODES.has(roleCode);
}

export function isSalaryRestrictedPermission(code: string): boolean {
  return (
    code.startsWith("salary.") ||
    code.startsWith("payroll.") ||
    code === "hr.read"
  );
}