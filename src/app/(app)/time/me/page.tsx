import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeSelfClient } from "@/components/features/time/TimeSelfClient";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

async function TimeSelfContent() {
  await requireRouteAccess("attendanceSelf");
  return <TimeSelfClient />;
}

export default function TimeSelfPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Personnel"
        pageDescription="Présence, demandes (congés, absences, TT) et timesheets."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <TimeSelfContent />
      </Suspense>
    </>
  );
}
