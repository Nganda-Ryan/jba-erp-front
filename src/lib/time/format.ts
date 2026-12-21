/**
 * Affichage temps : instants UTC dans le fuseau du collaborateur (jamais celui du navigateur par défaut).
 * Le front ne calcule pas de jours/heures ouvrés (BE-23).
 */

import { compareBusinessDates, parseBusinessDateParts } from "./business-date";

const FR_DATE = new Intl.DateTimeFormat("fr-FR", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const FR_DAY_MONTH = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

function utcNoonFromYmd(ymd: string): Date | null {
  const parts = parseBusinessDateParts(ymd);
  if (!parts) return null;
  return new Date(Date.UTC(parts.year, parts.month - 1, parts.day, 12, 0, 0));
}

/** Instant ISO UTC → heure locale du fuseau fourni (ex. Africa/Douala). */
export function formatInstant(isoUtc: string, timeZone: string): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return isoUtc;
  return new Intl.DateTimeFormat("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone,
  }).format(date);
}

/** Date métier `YYYY-MM-DD` → « ven. 5 févr. 2027 ». */
export function formatBusinessDate(ymd: string): string {
  const anchor = utcNoonFromYmd(ymd);
  if (!anchor) return ymd;
  return FR_DATE.format(anchor);
}

/** Période inclusive sur dates métier → « 8 au 12 févr. 2027 ». */
export function formatPeriod(startYmd: string, endYmd: string): string {
  const startAnchor = utcNoonFromYmd(startYmd);
  const endAnchor = utcNoonFromYmd(endYmd);
  if (!startAnchor || !endAnchor) {
    return `${startYmd} – ${endYmd}`;
  }
  const startParts = parseBusinessDateParts(startYmd)!;
  const endParts = parseBusinessDateParts(endYmd)!;
  const sameYear = startParts.year === endParts.year;
  const sameMonth = sameYear && startParts.month === endParts.month;

  if (sameMonth) {
    return `${startParts.day} au ${endParts.day} ${FR_DAY_MONTH.format(endAnchor).replace(/^\d+\s/, "")}`;
  }
  if (sameYear) {
    const endTail = FR_DAY_MONTH.format(endAnchor).replace(/^\d+\s/, "");
    return `${startParts.day} ${endTail.split(" ")[0]} au ${endParts.day} ${endTail}`;
  }
  return `${formatBusinessDate(startYmd)} – ${formatBusinessDate(endYmd)}`;
}

/** Période d’absence, avec heures locales si elles sont renseignées. */
export function formatAbsencePeriod(
  startYmd: string,
  endYmd: string,
  startTime?: string | null,
  endTime?: string | null,
): string {
  if (!startTime || !endTime) return formatPeriod(startYmd, endYmd);
  if (startYmd === endYmd) {
    return `${formatBusinessDate(startYmd)} ${startTime}-${endTime}`;
  }
  return `${formatBusinessDate(startYmd)} ${startTime} au ${formatBusinessDate(endYmd)} ${endTime}`;
}

export function formatBusinessDateTime(
  isoUtc: string,
  timeZone: string,
): string {
  const date = new Date(isoUtc);
  if (Number.isNaN(date.getTime())) return isoUtc;
  const ymd = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
  return `${formatBusinessDate(ymd)} ${formatInstant(isoUtc, timeZone)}`;
}

export function sortBusinessDates(dates: string[]): string[] {
  return [...dates].sort(compareBusinessDates);
}