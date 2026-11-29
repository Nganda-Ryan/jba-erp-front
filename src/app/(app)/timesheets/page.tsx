import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function TimesheetsPage() {
  await requireRouteAccess("timesheetsSelf");

  return (
    <>
      <PageBreadcrumb pageTitle="Mes timesheets" />
      <ComingSoon
        title="Timesheets"
        description="Jour, semaine et conformité personnelle."
      />
    </>
  );
}