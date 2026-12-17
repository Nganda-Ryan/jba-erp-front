export const pilotageMessages = {
  "pilotage.description":
    "Alertes discipline et absences pour le mois civil (jusqu’à aujourd’hui si le mois est en cours).",
  "pilotage.period":
    "Période du {start} au {end} (référence {month}).",
  "pilotage.kpi.discipline": "Discipline (seuil 3)",
  "pilotage.kpi.absence": "Absences à traiter",
  "pilotage.discipline.title": "Retards ou timesheets",
  "pilotage.discipline.hint":
    "3 retards non prévenus ou 3 journées sans timesheet sur le mois.",
  "pilotage.discipline.empty": "Aucun collaborateur au-dessus du seuil ce mois-ci.",
  "pilotage.discipline.col.person": "Collaborateur",
  "pilotage.discipline.col.lead": "N+1",
  "pilotage.discipline.col.late": "Retards non prévenus",
  "pilotage.discipline.col.timesheet": "Jours sans timesheet",
  "pilotage.discipline.col.reasons": "Motif",
  "pilotage.discipline.reason.late": "Retards",
  "pilotage.discipline.reason.timesheet": "Timesheets",
  "pilotage.absence.title": "Absences sans prévenir ni justificatif",
  "pilotage.absence.hint":
    "Présence non justifiée, absence déclarée sans pièce après 48 h ouvrées, ou statut injustifié.",
  "pilotage.absence.empty": "Aucune absence en retard de traitement.",
  "pilotage.absence.col.person": "Collaborateur",
  "pilotage.absence.col.lead": "N+1",
  "pilotage.absence.col.date": "Date",
  "pilotage.absence.col.kind": "Situation",
  "pilotage.absence.kind.attendance": "Absence non signalée",
  "pilotage.absence.kind.unjustified": "Justificatif manquant (clos)",
  "pilotage.absence.kind.overdue": "Justificatif en retard",
  "pilotage.lead.unset": "Non renseigné",
  "errors.pilotage.load": "Impossible de charger le cockpit de pilotage.",
} as const;