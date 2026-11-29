import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function TimesheetsReviewPage() {
  await requireRouteAccess("timesheetsReview");

  return (
    <>
      <PageBreadcrumb pageTitle="Validation timesheets" />
      <ComingSoon
        title="Revue timesheets"
        description="Chefs de projet, référents régie et direction PMO."
      />
    </>
  );
}