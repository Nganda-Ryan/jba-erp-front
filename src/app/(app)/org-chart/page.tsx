import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function OrgChartPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Organigramme" />
      <ComingSoon
        title="4 directions et pôles"
        description="Arbre organisationnel. L’API org n’est pas encore exposée."
      />
    </>
  );
}
