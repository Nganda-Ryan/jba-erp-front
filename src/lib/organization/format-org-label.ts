/** Trims a stray trailing period from catalogue pole / department names. */
export function formatOrgDisplayName(value: string | null | undefined): string | null {
  if (value == null) return null;
  const trimmed = value.trim().replace(/\.\s*$/, "");
  return trimmed.length > 0 ? trimmed : null;
}