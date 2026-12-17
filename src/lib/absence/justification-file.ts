/** Aligné sur `AbsencesService` / `POST /absences/{id}/justification` (PDF, JPEG, PNG). */
export const ABSENCE_JUSTIFICATION_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

export function isAllowedAbsenceJustificationFile(file: File): boolean {
  return ABSENCE_JUSTIFICATION_MIME_TYPES.has(file.type);
}