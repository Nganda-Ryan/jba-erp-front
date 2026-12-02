import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeTeamClient } from "@/components/features/time/TimeTeamClient";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

async function TimeTeamContent() {
  await requireRouteAccess("timeTeam");
  return <TimeTeamClient />;
}

export default function TimeTeamPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Temps de l’équipe"
        pageDescription="Présence, demandes et timesheets de l’équipe."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <TimeTeamContent />
      </Suspense>
    </>
  );
}
