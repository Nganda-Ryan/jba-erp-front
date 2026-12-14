export const EMPTY_TASK_DESCRIPTION_HTML = "<p></p>";

export function normalizeDescriptionForEditor(
  value: string | null | undefined,
): string {
  if (!value?.trim()) return EMPTY_TASK_DESCRIPTION_HTML;
  return value;
}

/** Strips empty editor markup before API create/patch. */
export function descriptionForApi(html: string): string | null {
  const text = html.replace(/<[^>]*>/g, "").trim();
  if (!text) return null;
  return html;
}