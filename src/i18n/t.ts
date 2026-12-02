import { fr } from "./fr";
import { adminAccessMessages } from "./sections/admin-access";
import { adminRolesMessages } from "./sections/admin-roles";
import { absencesMessages } from "./sections/absences";
import { leaveRequestsMessages } from "./sections/leave-requests";
import { orgChartMessages } from "./sections/org-chart";
import { peopleRoleAssignmentsMessages } from "./sections/people-role-assignments";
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
  ...scheduleProfilesMessages,
  ...leaveRequestsMessages,
  ...absencesMessages,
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
