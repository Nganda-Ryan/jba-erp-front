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

/** True when `value` is on or after `minInclusive` (`YYYY-MM-DD`). */
export function isBusinessDateOnOrAfter(
  value: string,
  minInclusive: string,
): boolean {
  return compareBusinessDates(value, minInclusive) >= 0;
}

/**
 * Inclusive period: empty `end` is valid; otherwise `end` must not precede `start`.
 */
export function isValidInclusiveBusinessDateRange(
  start: string,
  end: string,
): boolean {
  const endTrimmed = end.trim();
  if (!endTrimmed) return true;
  return isBusinessDateOnOrAfter(endTrimmed, start.trim());
}

/** Civil "today" as `YYYY-MM-DD` in the given IANA time zone (for date pickers / forms). */
export function todayBusinessDateInTimeZone(timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${m}-${d}`;
  }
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