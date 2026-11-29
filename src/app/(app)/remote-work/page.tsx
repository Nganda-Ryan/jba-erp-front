import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function RemoteWorkPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const tab = params.tab ?? "mine";
  if (tab === "pending") await requireRouteAccess("remoteWorkPending");
  else if (tab === "infractions-team") {
    await requireRouteAccess("remoteWorkInfractionsTeam");
  } else if (tab === "infractions-all") {
    await requireRouteAccess("remoteWorkInfractionsAll");
  } else await requireRouteAccess("remoteWorkPersonal");

  return (
    <>
      <PageBreadcrumb pageTitle="Télétravail" />
      <ComingSoon
        title="Télétravail"
        description="Planification, demandes, décisions et infractions."
      />
    </>
  );
}