import { Suspense } from "react";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { MyTasksClient } from "@/components/features/projects/MyTasksClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

async function MyTasksContent() {
  const permissionsSnapshot = await requireCatalogPermission(
    CATALOG_PERMISSION.projectsRead,
  );
  return <MyTasksClient permissionsSnapshot={permissionsSnapshot} />;
}

export default function ProjectTasksPage() {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <MyTasksContent />
    </Suspense>
  );
}