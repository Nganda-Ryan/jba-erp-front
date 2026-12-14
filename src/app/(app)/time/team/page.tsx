import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeTeamClient } from "@/components/features/time/TimeTeamClient";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireTimeTeamAccess } from "@/lib/rbac/require-time-team-access";

async function TimeTeamContent() {
  const access = await requireTimeTeamAccess();
  return <TimeTeamClient access={access} />;
}

export default function TimeTeamPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Équipe"
        pageDescription="Présence, demandes et timesheets de l’équipe."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <TimeTeamContent />
      </Suspense>
    </>
  );
}
