import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { FINANCE_BILLING_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";

export default function FinancePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Facturation et relances"
        pageDescription="Émission, suivi J-5 à J+60."
      />
      <CatalogReadGate anyOf={FINANCE_BILLING_VIEW_PERMISSIONS}>
        <ComingSoon
          title="Facturation et relances"
          description="Licences le 1er, régie avant le 5, forfait après PV. Relances jusqu’à J+60."
        />
      </CatalogReadGate>
    </>
  );
}
