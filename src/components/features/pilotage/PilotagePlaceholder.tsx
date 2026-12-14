import { ComingSoon } from "@/components/common/ComingSoon";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export function PilotagePlaceholder() {
  return (
    <RouteAccessBoundary access="pilotage">
      <ComingSoon
        title="Comité du lundi et 16 KPIs"
        description="Cockpit direction. API GET /api/v1/pilotage/dashboard non disponible."
      />
    </RouteAccessBoundary>
  );
}