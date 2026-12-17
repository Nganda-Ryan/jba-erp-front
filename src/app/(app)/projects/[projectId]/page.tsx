import { Suspense } from "react";

import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import {
  ProjectDetailClient,
  ProjectDetailSkeleton,
} from "@/components/features/projects/ProjectDetailClient";
import { PROJECT_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectDetailPage() {
  return (
    <Suspense fallback={<ProjectDetailSkeleton />}>
      <CatalogReadGate anyOf={PROJECT_VIEW_PERMISSIONS}>
        <ProjectDetailClient />
      </CatalogReadGate>
    </Suspense>
  );
}
