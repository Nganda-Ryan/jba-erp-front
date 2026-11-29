import {
  BriefcaseIcon,
  Building2Icon,
  CalendarCheckIcon,
  CalendarClockIcon,
  ClipboardCheckIcon,
  GaugeIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  SettingsIcon,
  TimerIcon,
  UsersIcon,
  WalletIcon,
} from "@animateicons/react/lucide";

import type { MenuItem } from "@/config/menus/types";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";
import { ROLE, USER_WRITE_ROLES } from "@/lib/rbac/roles";

export function buildAppMenuConfig(): MenuItem[] {
  return [
    {
      label: "Accueil",
      href: "/dashboard",
      icon: LayoutDashboardIcon,
      group: "Travail",
    },
    {
      label: "Temps et présence",
      href: "/attendance",
      icon: CalendarCheckIcon,
      group: "Temps et présence",
      children: [
        {
          label: "Ma présence",
          href: "/attendance",
          requiredAccess: ROUTE_ACCESS.attendanceSelf,
        },
        {
          label: "Congés",
          href: "/leave",
          requiredAccess: ROUTE_ACCESS.leaveMine,
        },
        {
          label: "Absences",
          href: "/absences",
          requiredAccess: ROUTE_ACCESS.absencesMine,
        },
        {
          label: "Télétravail",
          href: "/remote-work",
          requiredAccess: ROUTE_ACCESS.remoteWorkPersonal,
        },
        {
          label: "Mes timesheets",
          href: "/timesheets",
          requiredAccess: ROUTE_ACCESS.timesheetsSelf,
        },
        {
          label: "Présence équipe",
          href: "/attendance/team",
          requiredAccess: ROUTE_ACCESS.attendanceTeam,
        },
        {
          label: "Registre mensuel",
          href: "/attendance/monthly-register",
          requiredAccess: ROUTE_ACCESS.attendanceMonthlyRead,
        },
        {
          label: "Validation timesheets",
          href: "/timesheets/review",
          requiredAccess: ROUTE_ACCESS.timesheetsReview,
        },
        {
          label: "Validation client (régie)",
          href: "/timesheets/client-validation",
          requiredAccess: ROUTE_ACCESS.timesheetsClientValidation,
        },
        {
          label: "Suivi timesheets",
          href: "/timesheets/monitoring",
          requiredAccess: ROUTE_ACCESS.timesheetsMonitoring,
        },
        {
          label: "Horaires et calendriers",
          href: "/admin/schedules",
          icon: CalendarClockIcon,
          requiredAccess: ROUTE_ACCESS.adminSchedules,
        },
      ],
    },
    {
      label: "Projets et temps",
      href: "/projects",
      icon: KanbanIcon,
      group: "Travail",
    },
    {
      label: "Équipe",
      href: "/people",
      icon: UsersIcon,
      group: "Organisation",
      children: [
        { label: "Annuaire", href: "/people" },
        {
          label: "Organigramme",
          href: "/org-chart",
          requiredAccess: ROUTE_ACCESS.orgChartRead,
        },
        {
          label: "Organisation",
          href: "/organization",
          requiredAccess: ROUTE_ACCESS.orgChartRead,
        },
        { label: "Mon équipe", href: "/team" },
        { label: "Mon profil", href: "/me" },
      ],
    },
    {
      label: "Business et Clients",
      href: "/business",
      icon: BriefcaseIcon,
      group: "Pilotage",
    },
    {
      label: "Admin et Finance",
      href: "/finance",
      icon: WalletIcon,
      group: "Pilotage",
    },
    {
      label: "Pilotage Direction",
      href: "/pilotage",
      icon: GaugeIcon,
      group: "Pilotage",
      requiredAccess: ROUTE_ACCESS.pilotage,
    },
    {
      label: "Console Admin",
      href: "/admin/users",
      icon: SettingsIcon,
      group: "Administration",
      requiredAccess: ROUTE_ACCESS.adminUsers,
      children: [
        {
          label: "Utilisateurs",
          href: "/admin/users",
          requiredAccess: ROUTE_ACCESS.adminUsers,
        },
        {
          label: "Rôles",
          href: "/admin/roles",
          requiredAccess: ROUTE_ACCESS.adminRoles,
        },
        {
          label: "Organisation (écriture)",
          href: "/organization",
          icon: Building2Icon,
          requiredRolesAny: [...USER_WRITE_ROLES],
        },
        {
          label: "Horaires",
          href: "/admin/schedules",
          icon: TimerIcon,
          requiredAccess: ROUTE_ACCESS.adminSchedules,
        },
      ],
    },
  ];
}