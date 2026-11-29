import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function PilotagePage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Pilotage Direction" />
      <RouteAccessBoundary access="pilotage">
        <ComingSoon
          title="Comité du lundi et 16 KPIs"
          description="Cockpit direction. API GET /api/v1/pilotage/dashboard non disponible."
        />
      </RouteAccessBoundary>
    </>
  );
}
