import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { MyTasksClient } from "@/components/features/projects/MyTasksClient";
import { PROJECT_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectTasksPage() {
  return (
    <CatalogReadGate anyOf={PROJECT_VIEW_PERMISSIONS}>
      <MyTasksClient />
    </CatalogReadGate>
  );
}
