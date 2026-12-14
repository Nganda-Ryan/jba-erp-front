import { Suspense } from "react";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { ProjectDetailClient } from "@/components/features/projects/ProjectDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";
import { requireCatalogPermission } from "@/lib/rbac/require-catalog-permission";

type ProjectDetailPageProps = {
  params: Promise<{ projectId: string }>;
};

async function ProjectDetailPageContent({ params }: ProjectDetailPageProps) {
  const { projectId } = await params;
  const permissionsSnapshot = await requireCatalogPermission(
    CATALOG_PERMISSION.projectsRead,
  );
  return (
    <ProjectDetailClient
      projectId={projectId}
      permissionsSnapshot={permissionsSnapshot}
    />
  );
}

export default function ProjectDetailPage(props: ProjectDetailPageProps) {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <ProjectDetailPageContent params={props.params} />
    </Suspense>
  );
}