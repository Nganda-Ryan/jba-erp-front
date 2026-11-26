import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function ProjectsPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Projets & Temps" />
      <ComingSoon
        title="Portefeuille, gates et timesheets"
        description="Cycle de vie projet et saisie des heures. API non disponible sur core-api."
      />
    </>
  );
}
