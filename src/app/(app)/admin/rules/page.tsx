import { Suspense } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function AdminRulesContent() {
  await requireCatalogPermission(CATALOG_PERMISSION.policyManage);
  return (
    <ComingSoon
      title="Règles"
      description="Gates projets, SLA et scénarios v1. Le simulateur Dry-Run arrive au Sprint 3."
    />
  );
}

export default function AdminRulesPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Règles"
        pageDescription="Verrous, SLA et relances. Dry-Run plus tard."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <AdminRulesContent />
      </Suspense>
    </>
  );
}