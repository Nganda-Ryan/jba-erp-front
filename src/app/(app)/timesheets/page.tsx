import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function TimesheetsPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Mes timesheets" />
      <RouteAccessBoundary access="timesheetsSelf">
        <ComingSoon
          title="Timesheets"
          description="Jour, semaine et conformité personnelle."
        />
      </RouteAccessBoundary>
    </>
  );
}
