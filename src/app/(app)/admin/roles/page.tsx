import { Suspense } from "react";

import ContentLayout from "@/components/cards/ContentLayout";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

import { AdminRolesClient } from "./AdminRolesClient";
import { AdminRolesPageHeader } from "./AdminRolesPageHeader";

export default function AdminRolesPage() {
  return (
    <>
      <AdminRolesPageHeader />
      <Suspense fallback={<AdminRolesFallback />}>
        <AdminRolesAccess />
      </Suspense>
    </>
  );
}

async function AdminRolesAccess() {
  await requireRouteAccess("adminRoles");
  return <AdminRolesClient />;
}

function AdminRolesFallback() {
  return (
    <ContentLayout
      title={t("admin.roles.page.title")}
      description={t("admin.roles.page.description")}
    >
      <div
        className="space-y-2"
        role="status"
        aria-label={t("admin.roles.page.loading")}
      >
        <Skeleton className="h-9 w-full max-w-sm" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    </ContentLayout>
  );
}
