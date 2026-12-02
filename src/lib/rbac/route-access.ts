import type { RoleMatcher } from "@/lib/rbac/access";
import { ROLE } from "@/lib/rbac/roles";

const RD = {
  technique: { role: ROLE.RESP_DIR, directionCode: "TECHNICAL" } as const,
  pmo: { role: ROLE.RESP_DIR, directionCode: "PROJECTS_PMO" } as const,
  adminFinance: { role: ROLE.RESP_DIR, directionCode: "ADMIN_FINANCE" } as const,
  bizDev: { role: ROLE.RESP_DIR, directionCode: "BUSINESS_DEV" } as const,
};

const ALL: RoleMatcher = "*";

export const ROUTE_ACCESS = {
  attendanceSelf: [ALL],
  attendanceOther: [
    ROLE.LEAD_COMP,
    ROLE.REF_REGIE,
    ROLE.ASS_ADMIN,
    RD.adminFinance,
    ROLE.GERANT,
    ROLE.SYS_ADMIN,
  ],
  attendanceTeam: [ROLE.LEAD_COMP, ROLE.REF_REGIE, RD.technique, RD.pmo],
  attendanceMonthlyRead: [
    ROLE.LEAD_COMP,
    RD.adminFinance,
    ROLE.ASS_ADMIN,
    ROLE.GERANT,
    ROLE.SYS_ADMIN,
  ],
  attendanceMonthlySend: [ROLE.ASS_ADMIN, ROLE.GERANT, ROLE.SYS_ADMIN],
  leaveMine: [ALL],
  leavePending: [ROLE.LEAD_COMP],
  leaveAll: [ROLE.ASS_ADMIN, RD.adminFinance, ROLE.GERANT, ROLE.SYS_ADMIN],
  absencesMine: [ALL],
  absencesTeam: [ROLE.LEAD_COMP],
  absencesAll: [ROLE.ASS_ADMIN, RD.adminFinance, ROLE.GERANT, ROLE.SYS_ADMIN],
  remoteWorkPersonal: [ALL],
  remoteWorkPending: [ROLE.LEAD_COMP],
  remoteWorkInfractionsTeam: [ROLE.LEAD_COMP],
  remoteWorkInfractionsAll: [ROLE.ASS_ADMIN, ROLE.GERANT, ROLE.SYS_ADMIN],
  timesheetsSelf: [ALL],
  timesheetsReview: [ROLE.CHEF_PROJET, ROLE.REF_REGIE, RD.pmo],
  timesheetsClientValidation: [ROLE.REF_REGIE, RD.pmo, ROLE.ASS_ADMIN, RD.adminFinance, ROLE.TRESO_COMPTA, ROLE.GERANT, ROLE.SYS_ADMIN],
  timesheetsClientValidationWrite: [ROLE.REF_REGIE],
  timesheetsClientValidationCancel: [RD.pmo, ROLE.GERANT, ROLE.SYS_ADMIN],
  timesheetsMonitoring: [
    ROLE.ASS_PMO,
    RD.pmo,
    RD.technique,
    ROLE.LEAD_COMP,
    ROLE.GERANT,
    ROLE.SYS_ADMIN,
  ],
  timeTeam: [
    ROLE.LEAD_COMP,
    ROLE.REF_REGIE,
    ROLE.CHEF_PROJET,
    ROLE.ASS_ADMIN,
    ROLE.TRESO_COMPTA,
    ROLE.GERANT,
    ROLE.SYS_ADMIN,
    RD.technique,
    RD.pmo,
    RD.adminFinance,
  ],
  adminSchedules: [ROLE.SYS_ADMIN, ROLE.GERANT],
  settingsRules: [ROLE.SYS_ADMIN, ROLE.GERANT],
  financeBilling: [
    ROLE.ASS_ADMIN,
    RD.adminFinance,
    ROLE.TRESO_COMPTA,
    ROLE.GERANT,
    ROLE.SYS_ADMIN,
  ],
  miniapp: [ALL],
  pilotage: [ROLE.GERANT],
  adminUsers: [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN],
  adminRoles: [ROLE.SYS_ADMIN, ROLE.GERANT],
  adminAccess: [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN],
  adminAccessReview: [ROLE.SYS_ADMIN, ROLE.GERANT, ROLE.ASS_ADMIN],
  orgChartRead: [ALL],
  organizationWrite: [ROLE.SYS_ADMIN, ROLE.GERANT],
} as const satisfies Record<string, readonly RoleMatcher[]>;

export type RouteAccessKey = keyof typeof ROUTE_ACCESS;