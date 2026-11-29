import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function AttendanceTeamPage() {
  await requireRouteAccess("attendanceTeam");

  return (
    <>
      <PageBreadcrumb pageTitle="Présence équipe" />
      <ComingSoon
        title="Registre quotidien"
        description="Vue équipe réservée aux leads, référents régie et responsables de direction Technique ou PMO."
      />
    </>
  );
}