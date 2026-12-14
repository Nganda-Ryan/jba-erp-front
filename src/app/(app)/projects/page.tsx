import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  CatalogReadGate,
  EMPTY_EFFECTIVE_PERMISSIONS,
} from "@/components/auth/CatalogReadGate";
import { ProjectsClient } from "@/components/features/projects/ProjectsClient";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectsPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("projects.page.title")}
        pageDescription={t("projects.page.description")}
      />
      <CatalogReadGate code={CATALOG_PERMISSION.projectsRead}>
        <ProjectsClient permissionsSnapshot={EMPTY_EFFECTIVE_PERMISSIONS} />
      </CatalogReadGate>
    </div>
  );
}
