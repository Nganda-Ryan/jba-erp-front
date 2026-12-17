export const scheduleProfilesMessages = {
  "schedules.profiles.title": "Profils horaires",
  "schedules.profiles.navTitle": "Profils",
  "schedules.profiles.new": "Nouveau profil",
  "schedules.profiles.loading": "Chargement…",
  "schedules.profiles.loadError": "Impossible de charger les profils horaires.",
  "schedules.profiles.empty": "Aucun profil horaire.",
  "schedules.profiles.detail.capacity": "Capacité journalière",
  "schedules.profiles.detail.yes": "Oui",
  "schedules.profiles.detail.no": "Non",
  "schedules.profiles.detail.blockedDays": "Jours bloqués",
  "schedules.profiles.detail.none": "Aucun",
  "schedules.profiles.col.name": "Nom",
  "schedules.profiles.col.calendar": "Calendrier",
  "schedules.profiles.col.workRange": "Plage de travail",
  "schedules.profiles.col.presenceDeadline": "Heure limite de présence",
  "schedules.profiles.col.remoteMax": "Télétravail max / semaine",
  "schedules.profiles.col.assignments": "Collaborateurs",
  "schedules.profiles.col.actions": "Actions",
  "schedules.profiles.edit": "Modifier",
  "schedules.profiles.delete": "Supprimer",
  "schedules.profiles.deleteTitle": "Supprimer ce profil horaire ?",
  "schedules.profiles.deleteDescription":
    "Impossible si des collaborateurs y sont encore rattachés.",
  "schedules.profiles.deleting": "Suppression…",
  "schedules.profiles.deleted": "Profil horaire supprimé.",
  "schedules.profiles.inUse":
    "Ce profil est encore attribué à des collaborateurs",

  "schedules.profile.form.createTitle": "Nouveau profil horaire",
  "schedules.profile.form.editTitle": "Modifier le profil horaire",
  "schedules.profile.form.section.general": "Général",
  "schedules.profile.form.section.hours": "Horaires",
  "schedules.profile.form.section.presence": "Présence et contrôles",
  "schedules.profile.form.section.remote": "Télétravail / Congés",
  "schedules.profile.form.name": "Nom",
  "schedules.profile.form.nameHelp":
    "Libellé unique du profil, ex. Standard Interne.",
  "schedules.profile.form.nameRequired": "Le nom est obligatoire.",
  "schedules.profile.form.nameTaken": "Ce nom existe déjà",
  "schedules.profile.form.calendar": "Calendrier",
  "schedules.profile.form.calendarHelp":
    "Calendrier de jours ouvrés et fériés appliqué à ce profil.",
  "schedules.profile.form.calendarRequired": "Le calendrier est obligatoire.",
  "schedules.profile.form.workStart": "Début de journée",
  "schedules.profile.form.lunchStart": "Début de pause",
  "schedules.profile.form.lunchEnd": "Fin de pause",
  "schedules.profile.form.workEnd": "Fin de journée",
  "schedules.profile.form.hoursHelp":
    "Horaires et règles de télétravail associés à une équipe.",
  "schedules.profile.form.timeRequired": "Heure obligatoire (HH:mm).",
  "schedules.profile.form.timeInvalid": "Format HH:mm invalide.",
  "schedules.profile.form.capacity": "Capacité journalière (indicatif)",
  "schedules.profile.form.capacityValue": "{hours}",
  "schedules.profile.form.presenceDeadline": "Heure limite de présence",
  "schedules.profile.form.presenceDeadlineHelp":
    "Au-delà, la présence est considérée en retard.",
  "schedules.profile.form.n1CheckTime": "Contrôle N+1",
  "schedules.profile.form.n1CheckTimeHelp":
    "Heure du contrôle manager. Doit être après la limite de présence.",
  "schedules.profile.form.pmoCheckTime": "Contrôle timesheet PMO",
  "schedules.profile.form.pmoCheckTimeHelp":
    "Heure du contrôle PMO sur les timesheets.",
  "schedules.profile.form.presenceOrder":
    "Le contrôle N+1 doit être après l’heure limite de présence.",
  "schedules.profile.form.remoteMax": "Télétravail maximum / semaine",
  "schedules.profile.form.remoteMaxHelp":
    "Obsolète : le plafond hebdomadaire est défini dans Réglages → Configuration.",
  "schedules.profile.form.remoteBlocked": "Jours bloqués pour le télétravail",
  "schedules.profile.form.remoteBlockedHelp":
    "Jours où le télétravail n’est pas autorisé.",
  "schedules.profile.form.remoteBlockDemo": "Bloquer en période de démo client",
  "schedules.profile.form.remoteBlockDemoHelp":
    "Interdit le télétravail pendant les démos client.",
  "schedules.profile.form.remotePingSla": "SLA ping télétravail (min)",
  "schedules.profile.form.remotePingSlaHelp":
    "Délai max de réponse au ping de présence en télétravail.",
  "schedules.profile.form.remotePlanDay": "Jour limite de planification",
  "schedules.profile.form.remotePlanDayHelp":
    "Jour de la semaine pour planifier le télétravail de la semaine suivante.",
  "schedules.profile.form.leaveNotice": "Préavis de congé (jours)",
  "schedules.profile.form.leaveNoticeHelp":
    "Nombre minimum de jours ouvrés de préavis.",
  "schedules.profile.form.positiveRequired": "Valeur strictement positive.",
  "schedules.profile.form.create": "Créer",
  "schedules.profile.form.save": "Enregistrer",
  "schedules.profile.form.creating": "Création du profil…",
  "schedules.profile.form.updating": "Modification du profil…",
  "schedules.profile.form.created": "Profil horaire créé.",
  "schedules.profile.form.updated": "Profil horaire modifié.",
  "schedules.profile.form.saveError": "Enregistrement impossible.",
  "schedules.profile.form.discardTitle": "Abandonner les modifications ?",
  "schedules.profile.form.discardDescription":
    "Les changements non enregistrés seront perdus.",
  "schedules.profile.form.discardConfirm": "Abandonner",
} as const;
