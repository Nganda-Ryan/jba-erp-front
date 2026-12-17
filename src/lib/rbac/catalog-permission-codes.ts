/** API permission codes aligned with core-api `KNOWN_PERMISSIONS` (dot notation). */
export const CATALOG_PERMISSION = {
  directoryRead: "directory.read",
  usersRead: "users.read",
  usersWrite: "users.write",
  rolesRead: "roles.read",
  rolesWrite: "roles.write",
  accessReviewsRead: "access_reviews.read",
  accessReviewsWrite: "access_reviews.write",
  policyManage: "policy:manage",
  orgChartRead: "org.chart.read",
  departmentsWrite: "departments.write",
  polesWrite: "poles.write",
  orgWrite: "org.write",
  scheduleProfilesRead: "schedule_profiles.read",
  scheduleProfilesWrite: "schedule_profiles.write",
  workCalendarsRead: "work_calendars.read",
  workCalendarsWrite: "work_calendars.write",
  clientsRead: "clients.read",
  clientsWrite: "clients.write",
  projectsRead: "projects.read",
  projectsBrowse: "projects.browse",
  projectsWrite: "projects.write",
  projectGateTemplatesRead: "project_gate_templates.read",
  projectGateTemplatesWrite: "project_gate_templates.write",
  contractsRead: "contracts.read",
  contractsWrite: "contracts.write",
  attendanceRead: "attendance.read",
  attendanceWrite: "attendance.write",
  attendanceKiosk: "attendance.kiosk",
  leaveRequestsRead: "leave_requests.read",
  leaveRequestsWrite: "leave_requests.write",
  timesheetsRead: "timesheets.read",
  timesheetsWrite: "timesheets.write",
  financeRead: "finance.read",
  financeWrite: "finance.write",
  marketingRead: "marketing.read",
  marketingWrite: "marketing.write",
  onboardingRead: "onboarding.read",
  hrRead: "hr.read",
  salaryRead: "salary.read",
  salaryWrite: "salary.write",
  storageRead: "storage.read",
  storageWrite: "storage.write",
} as const;

/** Portefeuille et fiche projet : membre (`projects.read`) ou navigation libre (`projects.browse`). */
export const PROJECT_VIEW_PERMISSIONS = [
  CATALOG_PERMISSION.projectsRead,
  CATALOG_PERMISSION.projectsBrowse,
] as const;

/** Voir l’écran Directions / pôles (aligné API `org.chart.read`). */
export const ORG_STRUCTURE_VIEW_PERMISSIONS = [
  CATALOG_PERMISSION.orgChartRead,
  CATALOG_PERMISSION.departmentsWrite,
  CATALOG_PERMISSION.polesWrite,
] as const;