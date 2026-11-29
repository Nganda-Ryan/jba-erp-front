import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function AdminSchedulesPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Horaires et calendriers" />
      <RouteAccessBoundary access="adminSchedules">
        <ComingSoon
          title="Console horaires"
          description="Profils horaires et calendriers ouvrés (SYS_ADMIN, Gérant)."
        />
      </RouteAccessBoundary>
    </>
  );
}
