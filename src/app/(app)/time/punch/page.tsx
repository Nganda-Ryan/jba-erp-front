import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PointagePanel } from "@/components/features/time/PointagePanel";
import { CatalogReadGate } from "@/components/auth/CatalogReadGate";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function PunchKioskPage() {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("time.pointage.title")}
        pageDescription={t("time.pointage.description")}
      />
      <CatalogReadGate code={CATALOG_PERMISSION.attendanceKiosk}>
        <PointagePanel />
      </CatalogReadGate>
    </>
  );
}
