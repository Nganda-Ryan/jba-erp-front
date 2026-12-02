import {
  Building2Icon,
  CalendarCheckIcon,
  CalendarClockIcon,
  ChartLineIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  UsersIcon,
  WalletIcon,
} from "@animateicons/react/lucide";

import type { MenuItem } from "@/config/menus/types";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";

export function buildAppMenuConfig(): MenuItem[] {
  return [
    {
      label: "Aujourd’hui",
      href: "/dashboard",
      icon: LayoutDashboardIcon,
      group: "Aujourd’hui",
    },
    {
      label: "Pilotage",
      href: "/pilotage",
      icon: ChartLineIcon,
      group: "Aujourd’hui",
      requiredAccess: ROUTE_ACCESS.pilotage,
    },
    {
      label: "Temps",
      href: "/time/me",
      icon: CalendarCheckIcon,
      group: "Temps",
      children: [
        {
          label: "Mon temps",
          href: "/time/me",
          requiredAccess: ROUTE_ACCESS.attendanceSelf,
        },
        {
          label: "Temps de l’équipe",
          href: "/time/team",
          requiredAccess: ROUTE_ACCESS.timeTeam,
        },
      ],
    },
    {
      label: "Projets",
      href: "/projects",
      icon: KanbanIcon,
      group: "Projets",
      children: [
        { label: "Portefeuille", href: "/projects" },
        { label: "Mes tâches", href: "/projects/tasks" },
      ],
    },
    {
      label: "Finance",
      href: "/finance",
      icon: WalletIcon,
      group: "Finance",
      requiredAccess: ROUTE_ACCESS.financeBilling,
    },
    {
      label: "Équipe",
      href: "/people",
      icon: UsersIcon,
      group: "Équipe",
    },
    {
      label: "Réglages",
      href: "/admin/schedules",
      icon: SettingsIcon,
      group: "Réglages",
      children: [
        {
          label: "Horaires & Telegram",
          href: "/admin/schedules",
          icon: CalendarClockIcon,
          requiredAccess: ROUTE_ACCESS.adminSchedules,
        },
        {
          label: "Directions",
          href: "/admin/departments",
          icon: Building2Icon,
          requiredAccess: ROUTE_ACCESS.organizationWrite,
        },
        {
          label: "Accès",
          href: "/admin/access",
          icon: UsersIcon,
          requiredAccess: ROUTE_ACCESS.adminAccess,
        },
        {
          label: "Rôles et permissions",
          href: "/admin/roles",
          icon: UsersIcon,
          requiredAccess: ROUTE_ACCESS.adminRoles,
        },
        {
          label: "Règles",
          href: "/admin/rules",
          icon: SlidersHorizontalIcon,
          requiredAccess: ROUTE_ACCESS.settingsRules,
        },
      ],
    },
  ];
}
