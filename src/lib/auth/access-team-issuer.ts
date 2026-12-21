/** Normalizes the Zero Trust team domain to an HTTPS origin without a trailing slash. */
export function accessTeamIssuer(teamDomain: string): string {
  const trimmed = teamDomain.trim().replace(/\/+$/, "");
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
