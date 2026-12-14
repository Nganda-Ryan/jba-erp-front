import { Suspense } from "react";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { WorkCalendarDetailClient } from "@/components/features/settings/schedules/WorkCalendarDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionAny } from "@/lib/rbac/require-catalog-permission";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function CalendarDetailContent({ params }: PageProps) {
  await requireCatalogPermissionAny([
    CATALOG_PERMISSION.scheduleProfilesRead,
    CATALOG_PERMISSION.workCalendarsRead,
  ]);
  const { id } = await params;
  return <WorkCalendarDetailClient calendarId={id} />;
}

export default function WorkCalendarDetailPage({ params }: PageProps) {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <CalendarDetailContent params={params} />
    </Suspense>
  );
}
