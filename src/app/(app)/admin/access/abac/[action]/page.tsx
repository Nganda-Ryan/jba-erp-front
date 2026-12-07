import { Suspense } from "react";

import { AbacActionDetailClient } from "@/app/(app)/admin/access/abac/[action]/AbacActionDetailClient";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";
import ContentLayout from "@/components/cards/ContentLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { ABAC_ACTIONS_LIST_HREF } from "@/lib/abac/abac-routes";

type PageProps = {
  params: Promise<{ action: string }>;
};

export default async function AbacActionPage({ params }: PageProps) {
  const { action } = await params;
  const actionCode = decodeURIComponent(action);

  return (
    <>
      <PageBreadcrumb
        pageTitle={t("admin.access.abac.rulesTitle")}
        trail={[
          { label: "Accès", href: "/admin/access?tab=abac" },
          { label: t("admin.access.tabs.abac"), href: ABAC_ACTIONS_LIST_HREF },
        ]}
      />
      <RouteAccessBoundary access="adminAccess">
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
            <AbacActionDetailClient actionCode={actionCode} />
          </Suspense>
        </ContentLayout>
      </RouteAccessBoundary>
    </>
  );
}