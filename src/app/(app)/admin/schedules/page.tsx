import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { SchedulesSettingsClient } from "@/components/features/settings/SchedulesSettingsClient";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

async function SchedulesContent() {
  await requireRouteAccess("adminSchedules");
  return <SchedulesSettingsClient />;
}

export default function AdminSchedulesPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Horaires & Telegram"
        pageDescription="Calendriers, jours fériés, groupe Présence et rappels."
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <SchedulesContent />
      </Suspense>
    </>
  );
}
