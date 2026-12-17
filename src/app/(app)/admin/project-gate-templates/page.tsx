import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogPageFallback, CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { ProjectGateTemplatesPageClient } from "@/components/features/settings/gate-templates/ProjectGateTemplatesPageClient";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function AdminProjectGateTemplatesPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("admin.gateTemplates.pageTitle")}
        pageDescription={t("admin.gateTemplates.pageDescription")}
      />
      <CatalogReadGate code={CATALOG_PERMISSION.projectGateTemplatesRead}>
        <Suspense fallback={<CatalogPageFallback />}>
          <ProjectGateTemplatesPageClient />
        </Suspense>
      </CatalogReadGate>
    </>
  );
}
