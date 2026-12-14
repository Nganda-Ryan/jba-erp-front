import {
  CatalogReadGate,
  EMPTY_EFFECTIVE_PERMISSIONS,
} from "@/components/auth/CatalogReadGate";
import { MyTasksClient } from "@/components/features/projects/MyTasksClient";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectTasksPage() {
  return (
    <CatalogReadGate code={CATALOG_PERMISSION.projectsRead}>
      <MyTasksClient permissionsSnapshot={EMPTY_EFFECTIVE_PERMISSIONS} />
    </CatalogReadGate>
  );
}
