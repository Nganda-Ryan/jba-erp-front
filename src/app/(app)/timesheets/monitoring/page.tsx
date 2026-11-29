import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function TimesheetsMonitoringPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Suivi timesheets" />
      <RouteAccessBoundary access="timesheetsMonitoring">
        <ComingSoon
          title="Suivi timesheets"
          description="PMO, technique, leads et direction."
        />
      </RouteAccessBoundary>
    </>
  );
}
