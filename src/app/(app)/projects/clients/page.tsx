import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { ClientsClient } from "@/components/features/clients/ClientsClient";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function ClientsPageContent() {
  const permissionsSnapshot = await requireCatalogPermission(
    CATALOG_PERMISSION.clientsRead,
  );
  return <ClientsClient permissionsSnapshot={permissionsSnapshot} />;
}

export default function ClientsPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("clients.page.title")}
        pageDescription={t("clients.page.description")}
        trailPlacement="top"
        trail={[
          { label: t("clients.breadcrumb.portfolio"), href: "/projects" },
        ]}
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <ClientsPageContent />
      </Suspense>
    </div>
  );
}