export const absencesMessages = {
  "absence.requests.title": "Absences imprévues",
  "absence.requests.new": "Déclarer une absence",
  "absence.requests.empty": "Aucune absence déclarée.",
  "absence.requests.loadError": "Impossible de charger les absences.",
  "absence.requests.statusAll": "Tous les statuts",
  "absence.requests.statusFilter": "Statut",
  "absence.requests.typeFilter": "Type",
  "absence.requests.col.period": "Période",
  "absence.requests.col.status": "Statut",
  "absence.requests.col.justification": "Justificatif",
  "absence.requests.col.dueAt": "Échéance du justificatif",
  "absence.requests.col.collaborator": "Collaborateur",
  "absence.requests.justificationAwaiting": "Attendu",
  "absence.requests.justificationReceived": "Reçu",
  "absence.requests.cancel": "Annuler",

  "absence.form.createTitle": "Déclarer une absence imprévue",
  "absence.form.start": "Date de début",
  "absence.form.end": "Date de fin",
  "absence.form.startTime": "Heure de début",
  "absence.form.endTime": "Heure de fin",
  "absence.form.startRequired": "La date de début est obligatoire.",
  "absence.form.startTimeRequired": "L’heure de début est obligatoire.",
  "absence.form.endTimeRequired": "L’heure de fin est obligatoire.",
  "absence.form.endTimeAfterStart":
    "L’heure de fin doit être après l’heure de début.",
  "absence.form.endHelp":
    "Facultatif. Par défaut, l’absence couvre uniquement le jour de début.",
  "absence.form.timeHelp":
    "Obligatoire. Pour une absence partielle, indiquez le créneau, par exemple 12:00 à 14:00.",
  "absence.form.person": "Collaborateur",
  "absence.form.personHelp":
    "Vous-même, un N-1, ou tout collaborateur si vous avez l’écriture catalogue sur les demandes de congé.",
  "absence.form.personRequired": "Le collaborateur est obligatoire.",
  "absence.form.personPlaceholder": "Collaborateur",
  "absence.form.personSelf": "moi",
  "absence.form.deadlineHelp":
    "Signalez l’absence au N+1 avant l’heure limite de présence ({deadline}).",
  "absence.form.regieHelp":
    "En régie, prévenez aussi votre client en plus de la déclaration ici.",
  "absence.form.justification": "Justificatif",
  "absence.form.justificationHint":
    "Facultatif à la déclaration. Vous pourrez le déposer ou le remplacer ensuite.",
  "absence.form.justificationInvalid": "Formats acceptés : PDF, JPEG ou PNG.",
  "absence.form.createdUploadFailed":
    "Absence déclarée, mais l’envoi du justificatif a échoué. Déposez-le depuis le détail.",
  "absence.form.create": "Déclarer",
  "absence.form.creating": "Déclaration de l’absence…",
  "absence.form.created": "Absence déclarée.",
  "absence.form.createdNotified": "Absence prévenue. Justificatif à fournir.",
  "absence.form.createdUnnotified":
    "Absence déclarée. La journée reste non prévenue.",
  "absence.form.discardTitle": "Abandonner la déclaration ?",
  "absence.form.discardDescription":
    "Les informations saisies ne seront pas enregistrées.",
  "absence.form.discardConfirm": "Abandonner",

  "absence.detail.title": "Détail de l’absence",
  "absence.detail.timeline": "Frise",
  "absence.detail.declared": "Déclarée",
  "absence.detail.notified": "Absence prévenue",
  "absence.detail.unnotified": "Journée non prévenue",
  "absence.detail.justified": "Justificatif déposé",
  "absence.detail.cancelled": "Annulée",
  "absence.detail.dueAt": "Échéance du justificatif",
  "absence.detail.missing": "Absence introuvable.",
  "absence.detail.upload": "Déposer un justificatif",
  "absence.detail.replace": "Remplacer le justificatif",
  "absence.detail.download": "Télécharger le justificatif",
  "absence.detail.uploading": "Envoi du justificatif…",
  "absence.detail.uploaded": "Justificatif enregistré.",
  "absence.detail.close": "Fermer",
  "absence.detail.fileHelp": "PDF, JPEG ou PNG.",
  "absence.detail.fileTypeInvalid":
    "Formats acceptés : PDF, JPEG ou PNG.",

  "absence.decision.cancelTitle": "Annuler cette déclaration ?",
  "absence.decision.cancelDescription":
    "Utilisez cette action uniquement pour corriger une déclaration erronée.",
  "absence.decision.cancelling": "Annulation…",
  "absence.decision.cancelled": "Absence annulée.",

  "errors.absence.fileInvalid": "Type de fichier non autorisé",
} as const;
