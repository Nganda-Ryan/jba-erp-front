import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function TimesheetsMonitoringPage() {
  await requireRouteAccess("timesheetsMonitoring");

  return (
    <>
      <PageBreadcrumb pageTitle="Suivi timesheets" />
      <ComingSoon
        title="Suivi timesheets"
        description="PMO, technique, leads et direction."
      />
    </>
  );
}