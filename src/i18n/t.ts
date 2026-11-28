import { fr, type FrMessageKey } from "./fr";

export function t(
  key: string,
  fallback?: string,
  vars?: Record<string, string | number>,
): string {
  let value = key in fr ? fr[key as FrMessageKey] : (fallback ?? key);
  if (vars) {
    for (const [name, raw] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(raw));
    }
  }
  return value;
}
