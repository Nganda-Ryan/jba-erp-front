import { Suspense } from "react";

import {
  CatalogPageFallback,
  CatalogReadGate,
} from "@/components/auth/CatalogReadGate";
import { WorkCalendarDetailRoute } from "@/components/features/settings/schedules/WorkCalendarDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

const SCHEDULE_PAGE_PERMISSIONS = [
  CATALOG_PERMISSION.scheduleProfilesRead,
  CATALOG_PERMISSION.workCalendarsRead,
] as const;

export default function WorkCalendarDetailPage() {
  return (
    <CatalogReadGate anyOf={SCHEDULE_PAGE_PERMISSIONS}>
      <Suspense fallback={<CatalogPageFallback />}>
        <WorkCalendarDetailRoute />
      </Suspense>
    </CatalogReadGate>
  );
}
