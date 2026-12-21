import { fr } from "./fr";
import { adminAccessMessages } from "./sections/admin-access";
import { adminRolesMessages } from "./sections/admin-roles";
import { absencesMessages } from "./sections/absences";
import { attendanceMessages } from "./sections/attendance";
import { cashoutTypesMessages } from "./sections/cashout-types";
import { expensesMessages } from "./sections/expenses";
import { leaveRequestsMessages } from "./sections/leave-requests";
import { loginMessages } from "./sections/login";
import { orgChartMessages } from "./sections/org-chart";
import { peopleRoleAssignmentsMessages } from "./sections/people-role-assignments";
import { clientsMessages } from "./sections/clients";
import { pilotageMessages } from "./sections/pilotage";
import { routineMessages } from "./sections/routine";
import { projectGateTemplatesMessages } from "./sections/project-gate-templates";
import { projectsMessages } from "./sections/projects";
import { richTextMessages } from "./sections/rich-text";
import { remoteRequestsMessages } from "./sections/remote-requests";
import { configurationMessages } from "./sections/configuration";
import { scheduleProfilesMessages } from "./sections/schedule-profiles";
import { workCalendarsMessages } from "./sections/work-calendars";

/** Fusion explicite pour les clés résolues dynamiquement (`t("domain.feature.key")`). */
const messages: Record<string, string> = {
  ...fr,
  ...adminRolesMessages,
  ...adminAccessMessages,
  ...orgChartMessages,
  ...peopleRoleAssignmentsMessages,
  ...workCalendarsMessages,
  ...configurationMessages,
  ...scheduleProfilesMessages,
  ...leaveRequestsMessages,
  ...loginMessages,
  ...absencesMessages,
  ...attendanceMessages,
  ...cashoutTypesMessages,
  ...expensesMessages,
  ...remoteRequestsMessages,
  ...pilotageMessages,
  ...routineMessages,
  ...projectsMessages,
  ...projectGateTemplatesMessages,
  ...richTextMessages,
  ...clientsMessages,
};

export function t(
  key: string,
  fallback?: string,
  vars?: Record<string, string | number>,
): string {
  const resolved = messages[key];
  let value = resolved !== undefined ? resolved : (fallback ?? key);
  if (vars) {
    for (const [name, raw] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(raw));
    }
  }
  return value;
}
