export const HERO = {
  brand: "JBA Digital",
  titleLine1: "Piloter l’agence",
  titleLine2: "sans relances du gérant.",
  subtitle:
    "Portail interne unique : présence, projets, clients, finance et cockpit direction. Les règles s’exécutent ; la direction ne voit que les exceptions.",
  primaryCta: "Accéder au portail",
  primaryHref: "/login",
  secondaryCta: "Voir les modules",
  secondaryHref: "#modules",
  pillarsLabel: "Quatre directions, une console",
  pillars: [
    { title: "Business Dev", meta: "Pipeline, offres, passation" },
    { title: "Projets / PMO", meta: "Gates, timesheets, escalade" },
    { title: "Technique", meta: "Leads, qualité, discipline" },
    { title: "Admin & Finance", meta: "Relances, paie isolée, trésorerie" },
  ],
};

export const FEATURES = {
  titleLine1: "Role-first.",
  titleLine2: "Zéro friction.",
  cards: [
    {
      label: "Routine",
      title: "30 secondes pour pointer et timesheet",
      description:
        "Bonjour Telegram, checklist du jour, saisie des heures. La Mini App viendra ensuite ; le web ouvre déjà le cockpit.",
    },
    {
      label: "Discipline",
      title: "Management par exception",
      description:
        "Le N+1 valide à 9 h 45. Le gérant ne reçoit que les cas au-dessus des seuils.",
    },
    {
      label: "Confidentialité",
      title: "Paie et RH hors du cœur",
      description:
        "L’annuaire ne montre jamais un salaire. Les dossiers sensibles restent dans le worker RH.",
    },
    {
      label: "Règles",
      title: "Scénarios versionnés",
      description:
        "Horaires, SLA, relances J-5…J+60 : la console admin ajuste les seuils sans redeployer le métier.",
    },
  ],
};

export const MODULES = {
  eyebrow: "Modules",
  title: "Tout le guide 2027, dans un seul portail",
  subtitle:
    "Chaque collaborateur n’ouvre que ce que ses casquettes lui donnent. Les APIs arrivent module par module ; la navigation est déjà là.",
  items: [
    {
      id: "routine",
      title: "Ma Routine",
      text: "Statut du jour, checklist, timesheet rapide, 3 objectifs.",
    },
    {
      id: "presence",
      title: "Présence",
      text: "Registre 9 h 45, congés, télétravail, droit de grâce.",
    },
    {
      id: "projects",
      title: "Projets & Temps",
      text: "Gates écrits, jalons, consommation jours, escalade 3 niveaux.",
    },
    {
      id: "finance",
      title: "Admin & Finance",
      text: "Factures, relances, paiements du vendredi, espace paie isolé.",
    },
    {
      id: "pilotage",
      title: "Pilotage",
      text: "Comité du lundi 1 h et grille des 16 KPIs.",
    },
    {
      id: "admin",
      title: "Console",
      text: "Utilisateurs, organigramme, scénarios, délégations.",
    },
  ],
};

export const STATS = {
  eyebrow: "Objectif 2027",
  title: "Supprimer le pilotage par relances manuelles",
  items: [
    { value: "0", label: "Relance faite par le gérant (cible fin 2027)" },
    { value: "16", label: "KPIs de direction, pastille vert / orange / rouge" },
    { value: "10", label: "Règles non négociables, paramétrables" },
    { value: "4", label: "Directions sous le DG" },
  ],
};

export const FAQ_SECTION = {
  eyebrow: "FAQ",
  title: "Questions internes",
  subtitle: "Le portail s’ouvre aux collaborateurs JBA, pas au public client.",
};

export const FAQ_ITEMS = [
  {
    question: "Qui peut se connecter ?",
    answer:
      "Un compte actif dans core-api. En local, l’identité passe par l’email (x-user-email). En production, Cloudflare Access prendra le relais.",
  },
  {
    question: "Pourquoi je ne vois pas la finance ?",
    answer:
      "Les menus suivent vos rôles (SYS_ADMIN, GERANT, ASS_ADMIN, DEV…). Un développeur n’ouvre ni la trésorerie ni la paie.",
  },
  {
    question: "Où sont les salaires ?",
    answer:
      "Jamais dans l’annuaire ni dans GET /me. Ils resteront dans le worker RH isolé.",
  },
  {
    question: "Telegram remplace-t-il le portail ?",
    answer:
      "Non. Le bot sert le pointage et les alertes courtes. Le détail se consulte ici, derrière authentification.",
  },
];

export const FOOTER = {
  tagline:
    "JBA Digital : organisation, workflows écrits et tableau de bord mensuel. Portail interne 2027.",
  legal: "© JBA Digital. Usage interne.",
  columns: [
    {
      title: "Produit",
      links: [
        { label: "Modules", href: "#modules" },
        { label: "FAQ", href: "#faq" },
        { label: "Portail", href: "/login" },
      ],
    },
    {
      title: "Équipe",
      links: [
        { label: "Annuaire", href: "/directory" },
        { label: "Ma routine", href: "/dashboard" },
      ],
    },
  ],
};

export const MARKETING_NAV = [
  { label: "Produit", href: "#fonctionnalites" },
  { label: "Modules", href: "#modules" },
  { label: "FAQ", href: "#faq" },
];
