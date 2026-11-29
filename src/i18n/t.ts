import { fr } from "./fr";
import { adminRolesMessages } from "./sections/admin-roles";
import { orgChartMessages } from "./sections/org-chart";

/** Fusion explicite pour les clés résolues dynamiquement (`t("domain.feature.key")`). */
const messages: Record<string, string> = {
  ...fr,
  ...adminRolesMessages,
  ...orgChartMessages,
};

export function t(
  key: string,
  fallback?: string,
  vars?: Record<string, string | number>,
): string {
  const resolved = messages[key];
  let value = resolved !== undefined ? resolved : (fallback ?? key);
  if (vars) {
    for (const [name, raw] of Object.entries(vars)) {
      value = value.replaceAll(`{${name}}`, String(raw));
    }
  }
  return value;
}
