import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function TimesheetsClientValidationPage() {
  await requireRouteAccess("timesheetsClientValidation");

  return (
    <>
      <PageBreadcrumb pageTitle="Validation client (régie)" />
      <ComingSoon
        title="Validation client"
        description="Saisie réservée au référent régie du projet ; lecture élargie selon la matrice."
      />
    </>
  );
}