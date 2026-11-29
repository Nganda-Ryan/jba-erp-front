/** Dates métier `YYYY-MM-DD` : pas de `new Date("…")` (ambiguïté fuseau). */

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isBusinessDate(value: string): boolean {
  return parseBusinessDateParts(value) !== null;
}

export function parseBusinessDateParts(
  value: string,
): { year: number; month: number; day: number } | null {
  const match = ISO_DATE.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const utc = Date.UTC(year, month - 1, day);
  const probe = new Date(utc);
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }
  return { year, month, day };
}

export function compareBusinessDates(left: string, right: string): number {
  const a = parseBusinessDateParts(left);
  const b = parseBusinessDateParts(right);
  if (!a || !b) return left.localeCompare(right);
  if (a.year !== b.year) return a.year - b.year;
  if (a.month !== b.month) return a.month - b.month;
  return a.day - b.day;
}

export function addBusinessDays(ymd: string, deltaDays: number): string {
  const parts = parseBusinessDateParts(ymd);
  if (!parts) return ymd;
  const base = Date.UTC(parts.year, parts.month - 1, parts.day);
  const next = new Date(base + deltaDays * 86_400_000);
  const y = next.getUTCFullYear();
  const m = String(next.getUTCMonth() + 1).padStart(2, "0");
  const d = String(next.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}