import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function AttendanceTeamPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Présence équipe" />
      <RouteAccessBoundary access="attendanceTeam">
        <ComingSoon
          title="Registre quotidien"
          description="Vue équipe réservée aux leads, référents régie et responsables de direction Technique ou PMO."
        />
      </RouteAccessBoundary>
    </>
  );
}
