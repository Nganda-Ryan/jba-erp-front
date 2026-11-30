import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function ProjectsPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Portefeuille"
        pageDescription="Forfait, régie et SaaS. Verrous et escalades dans la fiche projet."
      />
      <ComingSoon
        title="Portefeuille"
        description="Cycle de vie projet, gates et conso jours. API non disponible sur core-api."
      />
    </>
  );
}
