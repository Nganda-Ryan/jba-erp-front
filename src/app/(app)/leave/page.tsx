import { Suspense } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

type LeavePageProps = {
  searchParams: Promise<{ tab?: string }>;
};

async function LeaveContent({ searchParams }: LeavePageProps) {
  const params = await searchParams;
  const tab = params.tab ?? "mine";
  if (tab === "pending") await requireRouteAccess("leavePending");
  else if (tab === "all") await requireRouteAccess("leaveAll");
  else await requireRouteAccess("leaveMine");

  return (
    <ComingSoon
      title="Demandes de congé"
      description="Onglets Mes demandes, À décider et Toutes (RBAC ERP-38)."
    />
  );
}

export default function LeavePage(props: LeavePageProps) {
  return (
    <>
      <PageBreadcrumb pageTitle="Congés" />
      <Suspense fallback={<RouteAccessFallback />}>
        <LeaveContent searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
