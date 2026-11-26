import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function BusinessPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Business & Clients" />
      <ComingSoon
        title="Pipeline, chiffrages et SAV"
        description="CRM interne. API non disponible sur core-api."
      />
    </>
  );
}
