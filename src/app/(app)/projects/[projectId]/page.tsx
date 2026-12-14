import { Suspense } from "react";

import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import {
  ProjectDetailClient,
  ProjectDetailSkeleton,
} from "@/components/features/projects/ProjectDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectDetailPage() {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <CatalogReadGate code={CATALOG_PERMISSION.projectsRead}>
        <ProjectDetailClient />
      </CatalogReadGate>
    </Suspense>
  );
}
