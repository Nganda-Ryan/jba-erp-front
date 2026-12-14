import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function MiniAppPlaceholderPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Mini App Telegram" />
      <RouteAccessBoundary access="miniapp">
        <ComingSoon
          title="Mini App"
          description="Accès authentifié, hors matrice de rôles web."
        />
      </RouteAccessBoundary>
    </>
  );
}
