import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { OrganizationClient } from "@/components/features/organization/OrganizationClient";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

async function OrganizationContent() {
  await requireRouteAccess("orgChartRead");
  return <OrganizationClient />;
}

export default function OrganizationPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Organisation" pageDescription={t("org.page.description")} />
      <Suspense fallback={<Skeleton className="h-[480px] w-full" />}>
        <OrganizationContent />
      </Suspense>
    </>
  );
}
