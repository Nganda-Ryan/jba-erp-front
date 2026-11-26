import {
  BriefcaseIcon,
  Building2Icon,
  CalendarCheckIcon,
  GaugeIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  UsersIcon,
  WalletIcon,
} from "@animateicons/react/lucide";

import type { MenuItem } from "@/config/menus/types";
import { PILOTAGE_ROLES, USER_WRITE_ROLES } from "@/lib/rbac/roles";

export function buildAppMenuConfig(): MenuItem[] {
  return [
    {
      label: "Accueil",
      href: "/dashboard",
      icon: LayoutDashboardIcon,
      group: "Travail",
    },
    {
      label: "Présence & Absences",
      href: "/presence",
      icon: CalendarCheckIcon,
      group: "Travail",
    },
    {
      label: "Projets & Temps",
      href: "/projects",
      icon: KanbanIcon,
      group: "Travail",
    },
    {
      label: "Équipe",
      href: "/directory",
      icon: UsersIcon,
      group: "Organisation",
      children: [
        { label: "Annuaire", href: "/directory" },
        { label: "Organigramme", href: "/org-chart" },
        { label: "Mon équipe", href: "/team" },
        { label: "Mon profil", href: "/me" },
      ],
    },
    {
      label: "Business & Clients",
      href: "/business",
      icon: BriefcaseIcon,
      group: "Pilotage",
    },
    {
      label: "Admin & Finance",
      href: "/finance",
      icon: WalletIcon,
      group: "Pilotage",
    },
    {
      label: "Pilotage Direction",
      href: "/pilotage",
      icon: GaugeIcon,
      group: "Pilotage",
      requiredRolesAny: PILOTAGE_ROLES,
    },
    {
      label: "Console Admin",
      href: "/admin/users",
      icon: SettingsIcon,
      group: "Administration",
      requiredRolesAny: USER_WRITE_ROLES,
      children: [
        {
          label: "Utilisateurs",
          href: "/admin/users",
          requiredRolesAny: USER_WRITE_ROLES,
        },
        {
          label: "Organisation",
          href: "/admin/organization",
          requiredRolesAny: USER_WRITE_ROLES,
          icon: Building2Icon,
        },
      ],
    },
  ];
}
