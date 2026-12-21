import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { BUSINESS_PIPELINE_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";

export default function BusinessPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Business & Clients" />
      <CatalogReadGate anyOf={BUSINESS_PIPELINE_VIEW_PERMISSIONS}>
        <ComingSoon
          title="Pipeline, chiffrages et SAV"
          description="CRM interne. API non disponible sur core-api."
        />
      </CatalogReadGate>
    </>
  );
}
