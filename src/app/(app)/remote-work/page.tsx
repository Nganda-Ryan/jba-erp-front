import { Suspense } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

type RemoteWorkPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

async function RemoteWorkContent({ searchParams }: RemoteWorkPageProps) {
  const params = await searchParams;
  const tab = params.tab ?? "mine";
  if (tab === "pending") await requireRouteAccess("remoteWorkPending");
  else if (tab === "infractions-team") {
    await requireRouteAccess("remoteWorkInfractionsTeam");
  } else if (tab === "infractions-all") {
    await requireRouteAccess("remoteWorkInfractionsAll");
  } else await requireRouteAccess("remoteWorkPersonal");

  return (
    <ComingSoon
      title="Télétravail"
      description="Planification, demandes, décisions et infractions."
    />
  );
}

export default function RemoteWorkPage(props: RemoteWorkPageProps) {
  return (
    <>
      <PageBreadcrumb pageTitle="Télétravail" />
      <Suspense fallback={<RouteAccessFallback />}>
        <RemoteWorkContent searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
