import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function TimesheetsClientValidationPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Validation client (régie)" />
      <RouteAccessBoundary access="timesheetsClientValidation">
        <ComingSoon
          title="Validation client"
          description="Saisie réservée au référent régie du projet ; lecture élargie selon la matrice."
        />
      </RouteAccessBoundary>
    </>
  );
}
