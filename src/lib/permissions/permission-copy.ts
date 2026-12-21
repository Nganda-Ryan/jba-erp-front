import { toApiPermissionCode } from "@/lib/permissions/permission-code";

export type PermissionLocale = "fr" | "en";

export type PermissionCopy = {
  label: string;
  description: string;
};

/**
 * Libellés et descriptions métier du catalogue RBAC (API `resource.action`).
 * La description reprend le comportement réel de core-api et des écrans front.
 */
export const PERMISSION_MODULE_LABELS: Record<
  string,
  Record<PermissionLocale, string>
> = {
  access_reviews: { fr: "Revue des accès", en: "Access reviews" },
  attendance: { fr: "Présence", en: "Attendance" },
  clients: { fr: "Clients", en: "Clients" },
  competency_poles: { fr: "Pôles de compétence", en: "Competency poles" },
  contracts: { fr: "Contrats", en: "Contracts" },
  departments: { fr: "Directions", en: "Departments" },
  directory: { fr: "Annuaire", en: "Directory" },
  finance: { fr: "Finance", en: "Finance" },
  hr: { fr: "RH", en: "HR" },
  invoices: { fr: "Factures", en: "Invoices" },
  leave_requests: { fr: "Congés et télétravail", en: "Leave and remote work" },
  marketing: { fr: "Marketing", en: "Marketing" },
  onboarding: { fr: "Onboarding", en: "Onboarding" },
  org: { fr: "Organisation", en: "Organisation" },
  org_profiles: {
    fr: "Profils organisationnels",
    en: "Organisation profiles",
  },
  payroll: { fr: "Paie", en: "Payroll" },
  poles: { fr: "Pôles de compétence", en: "Competency poles" },
  policy: { fr: "Politiques ABAC", en: "ABAC policies" },
  project_gate_templates: {
    fr: "Modèles de jalons",
    en: "Gate templates",
  },
  projects: { fr: "Projets", en: "Projects" },
  proposals: { fr: "Propositions", en: "Proposals" },
  reports: { fr: "Rapports", en: "Reports" },
  role_delegations: {
    fr: "Délégations de rôle",
    en: "Role delegations",
  },
  roles: { fr: "Rôles", en: "Roles" },
  salary: { fr: "Salaires", en: "Salary" },
  scenarios: { fr: "Règles métier", en: "Business rules" },
  schedule_profiles: {
    fr: "Profils horaires",
    en: "Schedule profiles",
  },
  storage: { fr: "Stockage", en: "Storage" },
  timesheets: { fr: "Temps et activités", en: "Timesheets and activities" },
  users: { fr: "Utilisateurs", en: "Users" },
  work_calendars: { fr: "Calendriers", en: "Calendars" },
};

export const PERMISSION_COPY: Record<
  string,
  Record<PermissionLocale, PermissionCopy>
> = {
  "access_reviews.read": {
    fr: {
      label: "Consulter la revue des accès",
      description:
        "Voir la campagne de revue des accès en cours et les comptes à contrôler.",
    },
    en: {
      label: "View access reviews",
      description:
        "View the current access review campaign and the accounts to review.",
    },
  },
  "access_reviews.write": {
    fr: {
      label: "Gérer la revue des accès",
      description:
        "Confirmer, ajuster ou clôturer une campagne de revue des accès.",
    },
    en: {
      label: "Manage access reviews",
      description:
        "Confirm, adjust or close an access review campaign.",
    },
  },
  "attendance.kiosk": {
    fr: {
      label: "Utiliser la borne de pointage",
      description:
        "Utiliser le pointage par QR code : générer et résoudre les demandes de pointage de la borne.",
    },
    en: {
      label: "Use the attendance kiosk",
      description:
        "Use QR-code attendance: create and resolve punch requests for the kiosk.",
    },
  },
  "attendance.n1.validate": {
    fr: {
      label: "Valider les présences de l’équipe",
      description:
        "Accéder à la validation des présences de son équipe (N+1) dans l’espace Temps.",
    },
    en: {
      label: "Approve team attendance",
      description:
        "Access direct-report (N+1) attendance approval in the Time area.",
    },
  },
  "attendance.read": {
    fr: {
      label: "Consulter les présences",
      description:
        "Consulter son pointage et les présences autorisées par son périmètre de rôle.",
    },
    en: {
      label: "View attendance",
      description:
        "View your own punches and the attendance records allowed by your role scope.",
    },
  },
  "attendance.write": {
    fr: {
      label: "Pointer et signaler un retard",
      description:
        "Enregistrer son arrivée et son départ, et signaler un retard.",
    },
    en: {
      label: "Clock in and report lateness",
      description: "Record your check-in/check-out and report late arrival.",
    },
  },
  "clients.read": {
    fr: {
      label: "Consulter les clients",
      description: "Voir la liste des clients et les projets liés à un client.",
    },
    en: {
      label: "View clients",
      description: "View the client list and the projects linked to a client.",
    },
  },
  "clients.write": {
    fr: {
      label: "Gérer les clients",
      description: "Créer, modifier et supprimer les clients.",
    },
    en: {
      label: "Manage clients",
      description: "Create, edit and delete clients.",
    },
  },
  "contracts.read": {
    fr: {
      label: "Consulter les contrats",
      description: "Voir les contrats commerciaux et leurs documents.",
    },
    en: {
      label: "View contracts",
      description: "View commercial contracts and their documents.",
    },
  },
  "contracts.write": {
    fr: {
      label: "Gérer les contrats",
      description:
        "Créer, modifier, signer ou supprimer les contrats commerciaux.",
    },
    en: {
      label: "Manage contracts",
      description: "Create, edit, sign or delete commercial contracts.",
    },
  },
  "departments.read": {
    fr: {
      label: "Consulter les directions",
      description:
        "Lire les directions du catalogue historique ; les écrans Directions utilisent la lecture de l’organigramme.",
    },
    en: {
      label: "View departments",
      description:
        "Read departments from the legacy catalogue; Departments screens use org chart read access.",
    },
  },
  "departments.write": {
    fr: {
      label: "Gérer les directions",
      description: "Créer, modifier et supprimer les directions.",
    },
    en: {
      label: "Manage departments",
      description: "Create, edit and delete departments.",
    },
  },
  "directory.read": {
    fr: {
      label: "Consulter l’annuaire",
      description: "Voir la liste des collaborateurs dans l’annuaire.",
    },
    en: {
      label: "View the directory",
      description: "View the list of employees in the directory.",
    },
  },
  "finance.read": {
    fr: {
      label: "Consulter les dépenses et décaissements",
      description:
        "Voir tous les documents de dépense, les types de décaissement et l’espace Finance.",
    },
    en: {
      label: "View expenses and payouts",
      description:
        "View all expense documents, cash-out types and the Finance area.",
    },
  },
  "finance.write": {
    fr: {
      label: "Gérer les dépenses et décaissements",
      description:
        "Gérer les types de décaissement et accepter, retourner, décaisser ou solder les dépenses.",
    },
    en: {
      label: "Manage expenses and payouts",
      description:
        "Manage cash-out types and accept, return, disburse or settle expenses.",
    },
  },
  "hr.read": {
    fr: {
      label: "Consulter les données RH confidentielles",
      description:
        "Voir les données RH confidentielles de son dossier ; réservée aux rôles SYS_ADMIN, Gérant et DAF.",
    },
    en: {
      label: "View confidential HR data",
      description:
        "View confidential HR data in your own record; restricted to SYS_ADMIN, Manager and CFO roles.",
    },
  },
  "invoices.read": {
    fr: {
      label: "Consulter la facturation",
      description:
        "Accéder à l’espace Facturation ; permission de catalogue sans route API dédiée aujourd’hui.",
    },
    en: {
      label: "View invoices",
      description:
        "Access the Invoicing area; catalogue permission with no dedicated API route yet.",
    },
  },
  "invoices.write": {
    fr: {
      label: "Gérer les factures",
      description:
        "Gérer la facturation ; permission de catalogue sans route API dédiée aujourd’hui.",
    },
    en: {
      label: "Manage invoices",
      description:
        "Manage invoicing; catalogue permission with no dedicated API route yet.",
    },
  },
  "leave_requests.read": {
    fr: {
      label: "Consulter les demandes des autres",
      description:
        "Voir les demandes de congé, d’absence et de télétravail des autres collaborateurs selon son périmètre.",
    },
    en: {
      label: "View other users’ requests",
      description:
        "View other users’ leave, absence and remote-work requests within your scope.",
    },
  },
  "leave_requests.write": {
    fr: {
      label: "Traiter les demandes des autres",
      description:
        "Agir sur les demandes de congé, d’absence et de télétravail d’autres collaborateurs.",
    },
    en: {
      label: "Process other users’ requests",
      description:
        "Act on other users’ leave, absence and remote-work requests.",
    },
  },
  "marketing.read": {
    fr: {
      label: "Consulter le marketing",
      description:
        "Voir les actions marketing et leur calendrier, ou y accéder via le rôle marketing.",
    },
    en: {
      label: "View marketing",
      description:
        "View marketing actions and their calendar, or access them through the marketing role.",
    },
  },
  "marketing.write": {
    fr: {
      label: "Gérer le marketing",
      description:
        "Créer, modifier, supprimer et valider les actions marketing et leur calendrier.",
    },
    en: {
      label: "Manage marketing",
      description:
        "Create, edit, delete and validate marketing actions and their calendar.",
    },
  },
  "onboarding.read": {
    fr: {
      label: "Consulter l’onboarding",
      description:
        "Voir le parcours d’onboarding d’un collaborateur et ses pièces liées.",
    },
    en: {
      label: "View onboarding",
      description:
        "View a user’s onboarding journey and its related documents.",
    },
  },
  "onboarding.write": {
    fr: {
      label: "Gérer l’onboarding",
      description:
        "Mettre à jour le parcours d’onboarding d’un collaborateur et ses pièces liées.",
    },
    en: {
      label: "Manage onboarding",
      description:
        "Update a user’s onboarding journey and its related documents.",
    },
  },
  "org.chart.read": {
    fr: {
      label: "Consulter l’organigramme",
      description:
        "Voir l’organigramme, les directions, les pôles et l’arbre organisationnel.",
    },
    en: {
      label: "View the org chart",
      description:
        "View the org chart, departments, competency poles and organisation tree.",
    },
  },
  "org.team.read": {
    fr: {
      label: "Consulter l’équipe",
      description:
        "Accéder à la vue annuaire/équipe de la page Personnes, avec la même garde que l’annuaire.",
    },
    en: {
      label: "View the team",
      description:
        "Access the directory/team view on the People page, with the same guard as the directory.",
    },
  },
  "org.write": {
    fr: {
      label: "Mettre à jour les profils organisationnels",
      description:
        "Modifier certains champs de profil organisationnel ; l’enregistrement complet nécessite aussi la gestion des profils organisationnels.",
    },
    en: {
      label: "Update organisation profiles",
      description:
        "Update some organisation profile fields; saving the full profile also requires organisation profile management.",
    },
  },
  "org_profiles.read": {
    fr: {
      label: "Consulter les profils organisationnels",
      description: "Voir le profil organisationnel d’un collaborateur.",
    },
    en: {
      label: "View organisation profiles",
      description: "View a user’s organisation profile.",
    },
  },
  "org_profiles.write": {
    fr: {
      label: "Gérer les profils organisationnels",
      description:
        "Modifier le profil organisationnel, l’onboarding et la suspension du télétravail d’un collaborateur.",
    },
    en: {
      label: "Manage organisation profiles",
      description:
        "Update a user’s organisation profile, onboarding and remote-work suspension.",
    },
  },
  "payroll.read": {
    fr: {
      label: "Consulter la paie",
      description:
        "Voir les données de paie ; réservée aux rôles SYS_ADMIN, Gérant et DAF.",
    },
    en: {
      label: "View payroll",
      description:
        "View payroll data; restricted to SYS_ADMIN, Manager and CFO roles.",
    },
  },
  "payroll.write": {
    fr: {
      label: "Gérer la paie",
      description:
        "Gérer les éléments de paie et les contrats associés ; réservée aux rôles SYS_ADMIN, Gérant et DAF.",
    },
    en: {
      label: "Manage payroll",
      description:
        "Manage payroll data and related contracts; restricted to SYS_ADMIN, Manager and CFO roles.",
    },
  },
  "poles.read": {
    fr: {
      label: "Consulter les pôles de compétence",
      description:
        "Lire les pôles du catalogue historique ; les écrans des pôles utilisent la lecture de l’organigramme.",
    },
    en: {
      label: "View competency poles",
      description:
        "Read competency poles from the legacy catalogue; pole screens use org chart read access.",
    },
  },
  "poles.write": {
    fr: {
      label: "Gérer les pôles de compétence",
      description:
        "Créer, modifier ou supprimer des pôles de compétence ; peut être limité à un pôle précis.",
    },
    en: {
      label: "Manage competency poles",
      description:
        "Create, edit or delete competency poles; may be scoped to a specific pole.",
    },
  },
  "policy.manage": {
    fr: {
      label: "Gérer les règles d’accès avancées",
      description:
        "Créer, modifier, activer ou désactiver les règles d’accès ABAC.",
    },
    en: {
      label: "Manage advanced access rules",
      description: "Create, edit, enable or disable ABAC access rules.",
    },
  },
  "project_gate_templates.read": {
    fr: {
      label: "Consulter les modèles de jalons",
      description: "Voir les modèles de jalons et les définitions de gates.",
    },
    en: {
      label: "View gate templates",
      description: "View project gate templates and gate definitions.",
    },
  },
  "project_gate_templates.write": {
    fr: {
      label: "Gérer les modèles de jalons",
      description:
        "Créer, modifier ou supprimer les modèles de jalons et les définitions de gates.",
    },
    en: {
      label: "Manage gate templates",
      description:
        "Create, edit or delete project gate templates and gate definitions.",
    },
  },
  "projects.browse": {
    fr: {
      label: "Parcourir tout le portefeuille projets",
      description:
        "Voir et ouvrir tous les projets sans être membre ; ne donne pas le droit de modifier.",
    },
    en: {
      label: "Browse the full project portfolio",
      description:
        "View and open all projects without being a member; does not grant edit rights.",
    },
  },
  "projects.read": {
    fr: {
      label: "Consulter ses projets",
      description:
        "Voir les projets, tâches et jalons dont on est membre ou responsable, ou avec l’accès au portefeuille.",
    },
    en: {
      label: "View own projects",
      description:
        "View projects, tasks and milestones where you are a member or manager, or with portfolio access.",
    },
  },
  "projects.write": {
    fr: {
      label: "Gérer les projets",
      description:
        "Créer des projets et modifier certains paramètres (santé, membres) ; peut être limité à un projet précis ou au chef de projet.",
    },
    en: {
      label: "Manage projects",
      description:
        "Create projects and update some settings (health, members); may be scoped to a specific project or project manager.",
    },
  },
  "proposals.read": {
    fr: {
      label: "Consulter les propositions commerciales",
      description:
        "Permission de catalogue pour les propositions ; aucune route API dédiée aujourd’hui.",
    },
    en: {
      label: "View commercial proposals",
      description:
        "Catalogue permission for proposals; no dedicated API route yet.",
    },
  },
  "proposals.write": {
    fr: {
      label: "Gérer les propositions commerciales",
      description:
        "Permission de catalogue pour gérer les propositions ; aucune route API dédiée aujourd’hui.",
    },
    en: {
      label: "Manage commercial proposals",
      description:
        "Catalogue permission to manage proposals; no dedicated API route yet.",
    },
  },
  "reports.read": {
    fr: {
      label: "Consulter les rapports",
      description:
        "Accéder aux rapports et à l’espace Facturation ; permission de catalogue sans route API dédiée aujourd’hui.",
    },
    en: {
      label: "View reports",
      description:
        "Access reports and the Invoicing area; catalogue permission with no dedicated API route yet.",
    },
  },
  "reports.write": {
    fr: {
      label: "Gérer les rapports",
      description:
        "Permission de catalogue pour gérer les rapports ; aucune route API dédiée aujourd’hui.",
    },
    en: {
      label: "Manage reports",
      description:
        "Catalogue permission to manage reports; no dedicated API route yet.",
    },
  },
  "role_delegations.read": {
    fr: {
      label: "Consulter les délégations de rôle",
      description:
        "Voir les délégations de rôle des autres collaborateurs ; ses propres délégations restent toujours accessibles.",
    },
    en: {
      label: "View role delegations",
      description:
        "View other users’ role delegations; your own delegations remain accessible regardless.",
    },
  },
  "role_delegations.write": {
    fr: {
      label: "Gérer les délégations de rôle",
      description:
        "Créer, modifier ou révoquer des délégations de rôle.",
    },
    en: {
      label: "Manage role delegations",
      description: "Create, edit or revoke role delegations.",
    },
  },
  "roles.read": {
    fr: {
      label: "Consulter les rôles et permissions",
      description:
        "Voir le catalogue des rôles, le catalogue des permissions et les affectations de rôles.",
    },
    en: {
      label: "View roles and permissions",
      description:
        "View roles, the permission catalogue and role assignments.",
    },
  },
  "roles.write": {
    fr: {
      label: "Gérer les rôles et affectations",
      description:
        "Créer, modifier ou supprimer des rôles, et affecter ou retirer des rôles aux collaborateurs.",
    },
    en: {
      label: "Manage roles and assignments",
      description:
        "Create, edit or delete roles, and assign or remove roles from users.",
    },
  },
  "salary.read": {
    fr: {
      label: "Consulter les salaires",
      description:
        "Voir les salaires et données confidentielles des contrats ; réservée aux rôles SYS_ADMIN, Gérant et DAF.",
    },
    en: {
      label: "View salary data",
      description:
        "View salaries and confidential contract data; restricted to SYS_ADMIN, Manager and CFO roles.",
    },
  },
  "salary.write": {
    fr: {
      label: "Gérer les contrats et salaires",
      description:
        "Créer et modifier les contrats de travail et leurs éléments salariaux ; réservée aux rôles SYS_ADMIN, Gérant et DAF.",
    },
    en: {
      label: "Manage contracts and salary data",
      description:
        "Create and edit employment contracts and their salary components; restricted to SYS_ADMIN, Manager and CFO roles.",
    },
  },
  "scenarios.read": {
    fr: {
      label: "Consulter les règles métier",
      description:
        "Permission de catalogue pour les scénarios et règles métier ; aucune route API dédiée aujourd’hui.",
    },
    en: {
      label: "View business rules",
      description:
        "Catalogue permission for scenarios and business rules; no dedicated API route yet.",
    },
  },
  "scenarios.write": {
    fr: {
      label: "Gérer les règles métier",
      description:
        "Permission de catalogue pour modifier les scénarios et règles métier ; aucune route API dédiée aujourd’hui.",
    },
    en: {
      label: "Manage business rules",
      description:
        "Catalogue permission to edit scenarios and business rules; no dedicated API route yet.",
    },
  },
  "schedule_profiles.read": {
    fr: {
      label: "Consulter les profils horaires",
      description:
        "Voir les profils horaires et la configuration de l’organisation.",
    },
    en: {
      label: "View schedule profiles",
      description:
        "View schedule profiles and the organisation configuration.",
    },
  },
  "schedule_profiles.write": {
    fr: {
      label: "Gérer les profils horaires",
      description:
        "Créer, modifier ou supprimer les profils horaires et la configuration associée.",
    },
    en: {
      label: "Manage schedule profiles",
      description:
        "Create, edit or delete schedule profiles and the related configuration.",
    },
  },
  "storage.delete": {
    fr: {
      label: "Supprimer les pièces jointes",
      description:
        "Supprimer des pièces jointes ; la suppression passe aujourd’hui par la gestion des pièces jointes.",
    },
    en: {
      label: "Delete attachments",
      description:
        "Delete attachments; deletion currently goes through attachment management.",
    },
  },
  "storage.read": {
    fr: {
      label: "Télécharger les pièces jointes",
      description:
        "Télécharger les pièces jointes hors entités métier, qui appliquent leur propre politique de lecture.",
    },
    en: {
      label: "Download attachments",
      description:
        "Download attachments outside business entities, which apply their own read policy.",
    },
  },
  "storage.write": {
    fr: {
      label: "Gérer les pièces jointes",
      description:
        "Ajouter, remplacer ou supprimer les pièces jointes hors entités métier, qui appliquent leur propre politique d’écriture.",
    },
    en: {
      label: "Manage attachments",
      description:
        "Add, replace or delete attachments outside business entities, which apply their own write policy.",
    },
  },
  "timesheets.generate": {
    fr: {
      label: "Générer les timesheets mensuels",
      description:
        "Générer les timesheets mensuels de l’équipe dans l’espace Temps.",
    },
    en: {
      label: "Generate monthly timesheets",
      description: "Generate monthly team timesheets in the Time area.",
    },
  },
  "timesheets.read": {
    fr: {
      label: "Consulter les timesheets de l’équipe",
      description:
        "Voir les timesheets et activités de l’équipe, en complément du périmètre métier (auteur, N+1, chef de projet).",
    },
    en: {
      label: "View team timesheets",
      description:
        "View team timesheets and activities, alongside business scope (author, direct manager, project manager).",
    },
  },
  "timesheets.write": {
    fr: {
      label: "Saisir et valider les timesheets",
      description:
        "Saisir ses activités et timesheets, et valider ou rejeter celles de son équipe.",
    },
    en: {
      label: "Enter and approve timesheets",
      description:
        "Enter your activities and timesheets, and approve or reject your team’s entries.",
    },
  },
  "users.read": {
    fr: {
      label: "Consulter les utilisateurs",
      description:
        "Voir la fiche détaillée d’un collaborateur, ou la sienne, notamment depuis l’annuaire.",
    },
    en: {
      label: "View users",
      description:
        "View a user’s detailed profile, or your own, including from the directory.",
    },
  },
  "users.write": {
    fr: {
      label: "Gérer les utilisateurs",
      description:
        "Créer des comptes collaborateurs et modifier leurs informations ou leur statut actif/inactif.",
    },
    en: {
      label: "Manage users",
      description:
        "Create user accounts and update their details or active/inactive status.",
    },
  },
  "work_calendars.read": {
    fr: {
      label: "Consulter les calendriers",
      description: "Voir les calendriers de travail et leurs jours fériés.",
    },
    en: {
      label: "View calendars",
      description: "View work calendars and their holidays.",
    },
  },
  "work_calendars.write": {
    fr: {
      label: "Gérer les calendriers",
      description:
        "Créer, modifier ou supprimer les calendriers de travail et leurs jours fériés.",
    },
    en: {
      label: "Manage calendars",
      description: "Create, edit or delete work calendars and their holidays.",
    },
  },
};

/** Retourne le libellé et la description lisibles d’une permission (FR par défaut). */
export function getPermissionCopy(
  code: string,
  locale: PermissionLocale = "fr",
): PermissionCopy {
  const apiCode = toApiPermissionCode(code);
  return (
    PERMISSION_COPY[apiCode]?.[locale] ?? {
      label: apiCode,
      description: "",
    }
  );
}
