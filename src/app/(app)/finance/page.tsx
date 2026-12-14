import { Suspense } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function FinanceContent() {
  await requireCatalogPermission(CATALOG_PERMISSION.financeRead);
  return (
    <ComingSoon
      title="Facturation et relances"
      description="Licences le 1er, régie avant le 5, forfait après PV. Relances jusqu’à J+60."
    />
  );
}

export default function FinancePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Facturation et relances"
        pageDescription="Émission, suivi J-5 à J+60."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <FinanceContent />
      </Suspense>
    </>
  );
}