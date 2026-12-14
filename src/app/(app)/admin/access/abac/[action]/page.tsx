import { Suspense } from "react";

import { AbacActionDetailClient } from "@/app/(app)/admin/access/abac/[action]/AbacActionDetailClient";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import ContentLayout from "@/components/cards/ContentLayout";
import { CatalogPageFallback, CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { t } from "@/i18n/t";
import { ABAC_ACTIONS_LIST_HREF } from "@/lib/abac/abac-routes";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function AbacActionPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("admin.access.abac.rulesTitle")}
        trail={[
          { label: "Accès", href: "/admin/access?tab=abac" },
          { label: t("admin.access.tabs.abac"), href: ABAC_ACTIONS_LIST_HREF },
        ]}
      />
      <ContentLayout
        title={t("admin.access.abac.rulesTitle")}
        description={t("admin.access.abac.andHint")}
      >
        <Suspense fallback={<CatalogPageFallback />}>
          <CatalogReadGate code={CATALOG_PERMISSION.policyManage}>
            <AbacActionDetailClient />
          </CatalogReadGate>
        </Suspense>
      </ContentLayout>
    </>
  );
}