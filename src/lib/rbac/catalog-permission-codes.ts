/** API permission codes aligned with core-api `KNOWN_PERMISSIONS` (dot notation). */
export const CATALOG_PERMISSION = {
  directoryRead: "directory.read",
  usersRead: "users.read",
  usersWrite: "users.write",
  departmentsRead: "departments.read",
  departmentsWrite: "departments.write",
  rolesRead: "roles.read",
  rolesWrite: "roles.write",
  polesRead: "poles.read",
  polesWrite: "poles.write",
  attendanceRead: "attendance.read",
  attendanceWrite: "attendance.write",
  attendanceKiosk: "attendance.kiosk",
  attendanceN1Validate: "attendance.n1.validate",
  leaveRequestsRead: "leave_requests.read",
  leaveRequestsWrite: "leave_requests.write",
  timesheetsRead: "timesheets.read",
  timesheetsWrite: "timesheets.write",
  timesheetsGenerate: "timesheets.generate",
  projectsRead: "projects.read",
  projectsBrowse: "projects.browse",
  projectsWrite: "projects.write",
  projectGateTemplatesRead: "project_gate_templates.read",
  projectGateTemplatesWrite: "project_gate_templates.write",
  clientsRead: "clients.read",
  clientsWrite: "clients.write",
  contractsRead: "contracts.read",
  contractsWrite: "contracts.write",
  proposalsRead: "proposals.read",
  proposalsWrite: "proposals.write",
  invoicesRead: "invoices.read",
  invoicesWrite: "invoices.write",
  financeRead: "finance.read",
  financeWrite: "finance.write",
  payrollRead: "payroll.read",
  payrollWrite: "payroll.write",
  salaryRead: "salary.read",
  salaryWrite: "salary.write",
  reportsRead: "reports.read",
  reportsWrite: "reports.write",
  scenariosRead: "scenarios.read",
  scenariosWrite: "scenarios.write",
  marketingRead: "marketing.read",
  marketingWrite: "marketing.write",
  orgChartRead: "org.chart.read",
  orgTeamRead: "org.team.read",
  orgWrite: "org.write",
  orgProfilesRead: "org_profiles.read",
  orgProfilesWrite: "org_profiles.write",
  hrRead: "hr.read",
  accessReviewsRead: "access_reviews.read",
  accessReviewsWrite: "access_reviews.write",
  scheduleProfilesRead: "schedule_profiles.read",
  scheduleProfilesWrite: "schedule_profiles.write",
  workCalendarsRead: "work_calendars.read",
  workCalendarsWrite: "work_calendars.write",
  onboardingRead: "onboarding.read",
  onboardingWrite: "onboarding.write",
  roleDelegationsRead: "role_delegations.read",
  roleDelegationsWrite: "role_delegations.write",
  policyManage: "policy.manage",
  storageRead: "storage.read",
  storageWrite: "storage.write",
  storageDelete: "storage.delete",
} as const;

/** Portefeuille et fiche projet : membre (`projects.read`) ou navigation libre (`projects.browse`). */
export const PROJECT_VIEW_PERMISSIONS = [
  CATALOG_PERMISSION.projectsRead,
  CATALOG_PERMISSION.projectsBrowse,
] as const;

/** Voir l’écran Directions / pôles (API `org.chart.read` ; `*.read` catalogue historique). */
export const ORG_STRUCTURE_VIEW_PERMISSIONS = [
  CATALOG_PERMISSION.orgChartRead,
  CATALOG_PERMISSION.departmentsRead,
  CATALOG_PERMISSION.polesRead,
  CATALOG_PERMISSION.departmentsWrite,
  CATALOG_PERMISSION.polesWrite,
] as const;

/** Annuaire / organigramme (`/people`). */
export const PEOPLE_DIRECTORY_PERMISSIONS = [
  CATALOG_PERMISSION.directoryRead,
  CATALOG_PERMISSION.orgChartRead,
  CATALOG_PERMISSION.orgTeamRead,
] as const;

/** Placeholder facturation (`/finance`) — `finance.read` aussi sur les types de décaissement. */
export const FINANCE_BILLING_VIEW_PERMISSIONS = [
  CATALOG_PERMISSION.financeRead,
  CATALOG_PERMISSION.invoicesRead,
  CATALOG_PERMISSION.reportsRead,
] as const;

/** Placeholder pipeline (`/business`). */
export const BUSINESS_PIPELINE_VIEW_PERMISSIONS = [
  CATALOG_PERMISSION.clientsRead,
  CATALOG_PERMISSION.contractsRead,
  CATALOG_PERMISSION.marketingRead,
  CATALOG_PERMISSION.proposalsRead,
  CATALOG_PERMISSION.scenariosRead,
] as const;
