import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function TimesheetsReviewPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Validation timesheets" />
      <RouteAccessBoundary access="timesheetsReview">
        <ComingSoon
          title="Revue timesheets"
          description="Chefs de projet, référents régie et direction PMO."
        />
      </RouteAccessBoundary>
    </>
  );
}
