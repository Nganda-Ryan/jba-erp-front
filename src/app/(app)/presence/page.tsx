import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function PresencePage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Présence & Absences" />
      <ComingSoon
        title="Registre, congés et télétravail"
        description="Contrôle 9 h 45, demandes de congés et TT. API non disponible sur core-api."
      />
    </>
  );
}
