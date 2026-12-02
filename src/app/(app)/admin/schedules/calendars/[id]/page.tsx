import { Suspense } from "react";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { WorkCalendarDetailClient } from "@/components/features/settings/schedules/WorkCalendarDetailClient";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

type PageProps = {
  params: Promise<{ id: string }>;
};

async function CalendarDetailContent({ params }: PageProps) {
  await requireRouteAccess("adminSchedules");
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
