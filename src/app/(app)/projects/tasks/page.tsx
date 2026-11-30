import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function ProjectTasksPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Mes tâches"
        pageDescription="Rien ne se travaille hors de l’outil projet."
      />
      <ComingSoon
        title="Mes tâches"
        description="Tâches assignées, blocages > 2 h. API non disponible sur core-api."
      />
    </>
  );
}
