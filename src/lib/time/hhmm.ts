/** Heures métier `HH:mm` (pas d’instant UTC). */

const HHMM = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function parseHhMm(value: string): number | null {
  const match = HHMM.exec(value.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

export function isHhMm(value: string): boolean {
  return parseHhMm(value) !== null;
}

/** Capacité journalière indicative : plage travail moins pause déjeuner. */
export function dailyCapacityHours(
  workStart: string,
  lunchStart: string,
  lunchEnd: string,
  workEnd: string,
): number | null {
  const start = parseHhMm(workStart);
  const lunchFrom = parseHhMm(lunchStart);
  const lunchTo = parseHhMm(lunchEnd);
  const end = parseHhMm(workEnd);
  if (
    start === null ||
    lunchFrom === null ||
    lunchTo === null ||
    end === null
  ) {
    return null;
  }
  const minutes = end - start - (lunchTo - lunchFrom);
  if (minutes <= 0) return null;
  return Math.round((minutes / 60) * 10) / 10;
}

export function formatCapacityHours(hours: number): string {
  if (Number.isInteger(hours)) return `${hours} h`;
  return `${hours.toLocaleString("fr-FR", { maximumFractionDigits: 1 })} h`;
}
