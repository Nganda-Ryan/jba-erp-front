import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogPageFallback, CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { SchedulesSettingsClient } from "@/components/features/settings/SchedulesSettingsClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

const SCHEDULE_PAGE_PERMISSIONS = [
  CATALOG_PERMISSION.scheduleProfilesRead,
  CATALOG_PERMISSION.workCalendarsRead,
] as const;

export default function AdminSchedulesPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Horaires & Telegram"
        pageDescription="Calendriers, jours fériés, groupe Présence et rappels."
      />
      <CatalogReadGate anyOf={SCHEDULE_PAGE_PERMISSIONS}>
        <Suspense fallback={<CatalogPageFallback />}>
          <SchedulesSettingsClient />
        </Suspense>
      </CatalogReadGate>
    </>
  );
}
