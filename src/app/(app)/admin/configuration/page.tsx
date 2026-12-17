import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogPageFallback, CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { ConfigurationSettingsClient } from "@/components/features/settings/configuration/ConfigurationSettingsClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { t } from "@/i18n/t";

export default function AdminConfigurationPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("configuration.page.title")}
        pageDescription={t("configuration.page.description")}
      />
      <CatalogReadGate code={CATALOG_PERMISSION.scheduleProfilesRead}>
        <Suspense fallback={<CatalogPageFallback />}>
          <ConfigurationSettingsClient />
        </Suspense>
      </CatalogReadGate>
    </>
  );
}