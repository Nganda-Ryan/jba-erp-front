import type { RoleMatcher } from "@/lib/rbac/access";
import type { IconHandle } from "@animateicons/react";
import type { ForwardRefExoticComponent, RefAttributes } from "react";

export type MenuIcon = ForwardRefExoticComponent<
  {
    size?: number;
    color?: string;
    className?: string;
    isAnimated?: boolean;
  } & RefAttributes<IconHandle>
>;

export interface MenuItem {
  label: string;
  href: string;
  icon?: MenuIcon;
  group?: string;
  /** Tous les rôles listés (AND). */
  requiredRoles?: readonly string[];
  /** Au moins un rôle (OR). Prend le pas sur `requiredRoles` s’il est défini. */
  requiredRolesAny?: readonly string[];
  /** Matrice ERP-38 (RESP_DIR scopé, délégations). */
  requiredAccess?: readonly RoleMatcher[];
  /** Au moins une permission catalogue (OR), via `isSamePermissionCode`. */
  requiredPermissionsAny?: readonly string[];
  /** Avec `requiredPermissionsAny`, ouvre aussi aux PM / leads de pôle. */
  allowWhenLead?: boolean;
  /** Entrée `/time/team` : au moins un onglet présence / demandes / timesheets autorisé. */
  requiredTimeTeamAccess?: boolean;
  children?: MenuItem[];
}
