"use client";

import { useCan, useCanAccess } from "@/hooks/useCan";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

/**
 * Org profile sheet access:
 * - GET /users/{id}/profile requires `org_profiles.read`.
 * - PUT /users/{id}/profile requires `org_profiles.write` and `org.write` (service check).
 */
export function useOrgProfileAbilities() {
  const readAccess = useCanAccess(CATALOG_PERMISSION.orgProfilesRead);
  const writeAccess = useCanAccess(CATALOG_PERMISSION.orgProfilesWrite);
  const canOrgWrite = useCan(CATALOG_PERMISSION.orgWrite);
  const loaded = readAccess.loaded && writeAccess.loaded;

  return {
    loaded,
    canRead: loaded && readAccess.allowed,
    canEdit: loaded && writeAccess.allowed && canOrgWrite,
  };
}
