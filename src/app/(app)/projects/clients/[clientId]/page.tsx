import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { ClientDetailRoute } from "@/components/features/clients/ClientDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ClientDetailPage() {
  return (
    <CatalogReadGate code={CATALOG_PERMISSION.clientsRead}>
      <ClientDetailRoute />
    </CatalogReadGate>
  );
}
