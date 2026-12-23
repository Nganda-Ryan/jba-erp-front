/**
 * Matches API `createUserBodySchema` (`z.email()`): requires a domain with a dot (e.g. user@host.tld).
 */
export function isAccountEmailFormatValid(raw: string): boolean {
  const value = raw.trim().toLowerCase();
  if (value.length === 0) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}