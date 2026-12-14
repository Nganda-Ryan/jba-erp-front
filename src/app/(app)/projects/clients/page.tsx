import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  CatalogReadGate,
  EMPTY_EFFECTIVE_PERMISSIONS,
} from "@/components/auth/CatalogReadGate";
import { ClientsClient } from "@/components/features/clients/ClientsClient";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function ClientsPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("clients.page.title")}
        pageDescription={t("clients.page.description")}
        trailPlacement="top"
        trail={[
          { label: t("clients.breadcrumb.portfolio"), href: "/projects" },
        ]}
      />
      <CatalogReadGate code={CATALOG_PERMISSION.clientsRead}>
        <ClientsClient permissionsSnapshot={EMPTY_EFFECTIVE_PERMISSIONS} />
      </CatalogReadGate>
    </div>
  );
}
