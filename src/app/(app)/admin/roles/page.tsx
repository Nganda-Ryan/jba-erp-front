import { redirect } from "next/navigation";

import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

export default async function AdminRolesPage() {
  await requireCatalogPermission(CATALOG_PERMISSION.rolesRead);
  redirect("/admin/access?tab=roles");
}