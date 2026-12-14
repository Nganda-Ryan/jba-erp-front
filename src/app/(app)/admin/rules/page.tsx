import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function AdminRulesPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Règles"
        pageDescription="Verrous, SLA et relances. Dry-Run plus tard."
      />
      <CatalogReadGate code={CATALOG_PERMISSION.policyManage}>
        <ComingSoon
          title="Règles"
          description="Gates projets, SLA et scénarios v1. Le simulateur Dry-Run arrive au Sprint 3."
        />
      </CatalogReadGate>
    </>
  );
}
