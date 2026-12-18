/** Libellés métier pour les modules du catalogue RBAC (API `modules[].module`). */
const MODULE_LABELS: Record<string, string> = {
  access_reviews: "Revue des accès",
  attendance: "Présence",
  clients: "Clients",
  contracts: "Contrats",
  departments: "Directions",
  directory: "Annuaire",
  finance: "Finance",
  hr: "RH",
  invoices: "Factures",
  leave_requests: "Congés et télétravail",
  marketing: "Marketing",
  onboarding: "Onboarding",
  org: "Organisation",
  org_profiles: "Profils organisationnels",
  payroll: "Paie",
  projects: "Projets",
  project_gate_templates: "Templates de gates",
  proposals: "Propositions",
  reports: "Rapports",
  roles: "Rôles",
  salary: "Salaires",
  scenarios: "Règles métier",
  schedule_profiles: "Profils horaires",
  storage: "Stockage",
  timesheets: "Timesheets",
  users: "Utilisateurs",
  work_calendars: "Calendriers",
  policy: "Politiques ABAC",
};

export function permissionModuleLabel(module: string): string {
  return MODULE_LABELS[module] ?? module.replaceAll("_", " ");
}