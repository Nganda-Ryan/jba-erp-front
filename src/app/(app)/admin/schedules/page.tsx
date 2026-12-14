import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { SchedulesSettingsClient } from "@/components/features/settings/SchedulesSettingsClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermissionAny } from "@/lib/rbac/require-catalog-permission";

async function SchedulesContent() {
  await requireCatalogPermissionAny([
    CATALOG_PERMISSION.scheduleProfilesRead,
    CATALOG_PERMISSION.workCalendarsRead,
  ]);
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
