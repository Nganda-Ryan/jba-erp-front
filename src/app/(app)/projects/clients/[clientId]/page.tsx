import { Suspense } from "react";

import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import {
  ClientDetailClient,
  ClientDetailSkeleton,
} from "@/components/features/clients/ClientDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ClientDetailPage() {
  return (
    <Suspense fallback={<ClientDetailSkeleton />}>
      <CatalogReadGate code={CATALOG_PERMISSION.clientsRead}>
        <ClientDetailClient />
      </CatalogReadGate>
    </Suspense>
  );
}
