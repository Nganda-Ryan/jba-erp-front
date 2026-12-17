import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { ProjectsClient } from "@/components/features/projects/ProjectsClient";
import { t } from "@/i18n/t";
import { PROJECT_VIEW_PERMISSIONS } from "@/lib/rbac/catalog-permission-codes";

export default function ProjectsPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("projects.page.title")}
        pageDescription={t("projects.page.description")}
      />
      <CatalogReadGate anyOf={PROJECT_VIEW_PERMISSIONS}>
        <ProjectsClient />
      </CatalogReadGate>
    </div>
  );
}
