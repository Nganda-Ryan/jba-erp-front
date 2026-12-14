import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { ProjectDetailRoute } from "@/components/features/projects/ProjectDetailClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectDetailPage() {
  return (
    <CatalogReadGate code={CATALOG_PERMISSION.projectsRead}>
      <ProjectDetailRoute />
    </CatalogReadGate>
  );
}
