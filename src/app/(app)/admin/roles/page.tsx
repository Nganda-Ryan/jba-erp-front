import { CatalogReadGate, ReplaceHref } from "@/components/auth/CatalogReadGate";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function AdminRolesPage() {
  return (
    <CatalogReadGate code={CATALOG_PERMISSION.rolesRead}>
      <ReplaceHref href="/admin/access?tab=roles" />
    </CatalogReadGate>
  );
}
