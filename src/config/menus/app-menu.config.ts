import {
  Building2Icon,
  CalendarCheckIcon,
  CalendarClockIcon,
  ChartLineIcon,
  FlagIcon,
  KanbanIcon,
  LayoutDashboardIcon,
  ReceiptIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  UsersIcon,
  WalletIcon,
} from "@animateicons/react/lucide";

import type { MenuItem } from "@/config/menus/types";
import { t } from "@/i18n/t";
import {
  CATALOG_PERMISSION,
  FINANCE_BILLING_VIEW_PERMISSIONS,
  ORG_STRUCTURE_VIEW_PERMISSIONS,
  PEOPLE_DIRECTORY_PERMISSIONS,
} from "@/lib/rbac/catalog-permission-codes";
import { ROUTE_ACCESS } from "@/lib/rbac/route-access";

export function buildAppMenuConfig(): MenuItem[] {
  return [
    {
      label: t("nav.dashboard"),
      href: "/dashboard",
      icon: ChartLineIcon,
      group: "Aujourd’hui",
      requiredAccess: ROUTE_ACCESS.dashboard,
    },
    {
      label: t("nav.routine"),
      href: "/routine",
      icon: LayoutDashboardIcon,
      group: "Aujourd’hui",
    },
    {
      label: "Temps & activités",
      href: "/time/me",
      icon: CalendarCheckIcon,
      group: "Temps",
      children: [
        {
          label: "Personnel",
          href: "/time/me",
          requiredAccess: ROUTE_ACCESS.attendanceSelf,
        },
        {
          label: "Pointage",
          href: "/time/punch",
          requiredPermissionsAny: [CATALOG_PERMISSION.attendanceKiosk],
        },
        {
          label: "Équipe",
          href: "/time/team",
          requiredTimeTeamAccess: true,
        },
      ],
    },
    {
      label: "Projets",
      href: "/projects",
      icon: KanbanIcon,
      group: "Projets",
      children: [
        {
          label: "Portefeuille",
          href: "/projects",
          requiredPermissionsAny: [
            CATALOG_PERMISSION.projectsRead,
            CATALOG_PERMISSION.projectsBrowse,
          ],
        },
        {
          label: t("clients.menu.label"),
          href: "/projects/clients",
          requiredPermissionsAny: [CATALOG_PERMISSION.clientsRead],
        },
        { label: "Mes tâches", href: "/projects/tasks" },
      ],
    },
    {
      label: "Finance",
      href: "/finance/expenses",
      icon: WalletIcon,
      group: "Finance",
      children: [
        {
          label: t("expenses.menu"),
          href: "/finance/expenses",
        },
        {
          label: t("expenses.billingMenu"),
          href: "/finance",
          requiredPermissionsAny: [...FINANCE_BILLING_VIEW_PERMISSIONS],
        },
      ],
    },
    {
      label: "Équipe",
      href: "/people",
      icon: UsersIcon,
      group: "Équipe",
      children: [
        {
          label: "Annuaire",
          href: "/people",
          requiredPermissionsAny: [...PEOPLE_DIRECTORY_PERMISSIONS],
        },
        {
          label: t("onboarding.menu.label"),
          href: "/onboarding",
        },
      ],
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
          requiredPermissionsAny: [
            CATALOG_PERMISSION.scheduleProfilesRead,
            CATALOG_PERMISSION.workCalendarsRead,
          ],
        },
        {
          label: "Directions",
          href: "/admin/departments",
          icon: Building2Icon,
          requiredPermissionsAny: [...ORG_STRUCTURE_VIEW_PERMISSIONS],
        },
        {
          label: "Accès",
          href: "/admin/access",
          icon: UsersIcon,
          requiredPermissionsAny: [
            CATALOG_PERMISSION.rolesRead,
            CATALOG_PERMISSION.accessReviewsRead,
            CATALOG_PERMISSION.policyManage,
          ],
        },
        {
          label: "Configuration",
          href: "/admin/configuration",
          icon: SlidersHorizontalIcon,
          requiredPermissionsAny: [CATALOG_PERMISSION.scheduleProfilesRead],
        },
        {
          label: t("admin.gateTemplates.menu"),
          href: "/admin/project-gate-templates",
          icon: FlagIcon,
          requiredPermissionsAny: [CATALOG_PERMISSION.projectGateTemplatesRead],
        },
        {
          label: t("cashoutTypes.menu"),
          href: "/admin/cashout-types",
          icon: ReceiptIcon,
          requiredPermissionsAny: [CATALOG_PERMISSION.financeRead],
        },
      ],
    },
  ];
}
