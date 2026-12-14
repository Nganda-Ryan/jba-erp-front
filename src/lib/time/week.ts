import { addBusinessDays, parseBusinessDateParts } from "./business-date";

/** Lundi = début de semaine (ERP-39). */
export function weekStart(ymd: string): string {
  const parts = parseBusinessDateParts(ymd);
  if (!parts) return ymd;
  const noonUtc = Date.UTC(parts.year, parts.month - 1, parts.day, 12);
  const date = new Date(noonUtc);
  const day = date.getUTCDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  return addBusinessDays(ymd, mondayOffset);
}

export function weekRange(ymd: string): { start: string; end: string } {
  const start = weekStart(ymd);
  const end = addBusinessDays(start, 6);
  return { start, end };
}