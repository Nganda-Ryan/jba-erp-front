import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function FinancePage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Admin & Finance" />
      <ComingSoon
        title="Factures, relances et paiements"
        description="Trésorerie du vendredi et relances J-5…J+60. API non disponible sur core-api."
      />
    </>
  );
}
