import { Suspense } from "react";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { TimeSelfClient } from "@/components/features/time/TimeSelfClient";

export default function TimeSelfPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Personnel"
        pageDescription="Présence, demandes (congés, absences, TT) et timesheets."
      />
      <Suspense fallback={<CatalogPageFallback />}>
        <TimeSelfClient />
      </Suspense>
    </>
  );
}