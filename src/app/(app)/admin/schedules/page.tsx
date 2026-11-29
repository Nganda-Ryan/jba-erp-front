import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function AdminSchedulesPage() {
  await requireRouteAccess("adminSchedules");

  return (
    <>
      <PageBreadcrumb pageTitle="Horaires et calendriers" />
      <ComingSoon
        title="Console horaires"
        description="Profils horaires et calendriers ouvrés (SYS_ADMIN, Gérant)."
      />
    </>
  );
}