import { Suspense } from "react";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { ClientDetailClient } from "@/components/features/clients/ClientDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

type ClientDetailPageProps = {
  params: Promise<{ clientId: string }>;
};

async function ClientDetailPageContent({ params }: ClientDetailPageProps) {
  const { clientId } = await params;
  const permissionsSnapshot = await requireCatalogPermission(
    CATALOG_PERMISSION.clientsRead,
  );
  return (
    <ClientDetailClient
      clientId={clientId}
      permissionsSnapshot={permissionsSnapshot}
    />
  );
}

export default function ClientDetailPage(props: ClientDetailPageProps) {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <ClientDetailPageContent params={props.params} />
    </Suspense>
  );
}