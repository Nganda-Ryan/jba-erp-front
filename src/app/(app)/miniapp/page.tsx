import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function MiniAppPlaceholderPage() {
  await requireRouteAccess("miniapp");

  return (
    <>
      <PageBreadcrumb pageTitle="Mini App Telegram" />
      <ComingSoon
        title="Mini App"
        description="Accès authentifié, hors matrice de rôles web."
      />
    </>
  );
}