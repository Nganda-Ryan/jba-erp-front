import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DirectoryClient } from "./DirectoryClient";

export default function DirectoryPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Annuaire"
        pageDescription="Collaborateurs actifs. Aujourd’hui l’API liste n’est ouverte qu’aux rôles SYS_ADMIN, GERANT et ASS_ADMIN."
      />
      <DirectoryClient />
    </>
  );
}
