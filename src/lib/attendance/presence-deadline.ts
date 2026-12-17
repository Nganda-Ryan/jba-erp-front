function localMinutes(timeZone: string, date: Date): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

function parseHhMm(hhmm: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

/** True when the instant is strictly before the profile presence deadline in `timeZone`. */
export function isBeforePresenceDeadline(
  timeZone: string,
  presenceDeadline: string,
  now = new Date(),
): boolean {
  const deadlineMinutes = parseHhMm(presenceDeadline);
  if (deadlineMinutes === null) return true;
  return localMinutes(timeZone, now) < deadlineMinutes;
}