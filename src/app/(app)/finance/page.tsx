import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function FinancePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Facturation et relances"
        pageDescription="Émission, suivi J-5 à J+60."
      />
      <RouteAccessBoundary access="financeBilling">
        <ComingSoon
          title="Facturation et relances"
          description="Licences le 1er, régie avant le 5, forfait après PV. Relances jusqu’à J+60."
        />
      </RouteAccessBoundary>
    </>
  );
}
