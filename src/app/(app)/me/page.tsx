import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { MeClient } from "./MeClient";

export default function MePage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Moi"
        pageDescription="Identité, casquettes et rattachement. Aucune donnée de paie ici."
      />
      <MeClient />
    </>
  );
}
