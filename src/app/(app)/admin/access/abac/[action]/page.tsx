import { Suspense } from "react";

import { AbacActionDetailClient } from "@/app/(app)/admin/access/abac/[action]/AbacActionDetailClient";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import ContentLayout from "@/components/cards/ContentLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { ABAC_ACTIONS_LIST_HREF } from "@/lib/abac/abac-routes";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

type PageProps = {
  params: Promise<{ action: string }>;
};

async function AbacActionPageContent({ params }: PageProps) {
  const { action } = await params;
  const actionCode = decodeURIComponent(action);
  await requireCatalogPermission(CATALOG_PERMISSION.policyManage);
  return <AbacActionDetailClient actionCode={actionCode} />;
}

export default function AbacActionPage({ params }: PageProps) {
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
        <Suspense
          fallback={
            <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          }
        >
          <AbacActionPageContent params={params} />
        </Suspense>
      </ContentLayout>
    </>
  );
}