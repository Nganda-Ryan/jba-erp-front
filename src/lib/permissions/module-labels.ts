import {
  PERMISSION_MODULE_LABELS,
  type PermissionLocale,
} from "@/lib/permissions/permission-copy";

/** Libellés métier (FR/EN) pour les modules du catalogue RBAC (API `modules[].module`). */
export function permissionModuleLabel(
  module: string,
  locale: PermissionLocale = "fr",
): string {
  const entry = PERMISSION_MODULE_LABELS[module];
  if (entry) return entry[locale];
  return module.replaceAll("_", " ");
}
