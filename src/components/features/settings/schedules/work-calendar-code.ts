export function normalizeWorkCalendarCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9_]/g, "").slice(0, 50);
}
