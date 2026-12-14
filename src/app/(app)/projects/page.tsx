import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { ProjectsClient } from "@/components/features/projects/ProjectsClient";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function ProjectsContent() {
  const permissionsSnapshot = await requireCatalogPermission(
    CATALOG_PERMISSION.projectsRead,
  );
  return <ProjectsClient permissionsSnapshot={permissionsSnapshot} />;
}

export default function ProjectsPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("projects.page.title")}
        pageDescription={t("projects.page.description")}
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <ProjectsContent />
      </Suspense>
    </div>
  );
}