import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function AttendanceMonthlyRegisterPage() {
  await requireRouteAccess("attendanceMonthlyRead");

  return (
    <>
      <PageBreadcrumb pageTitle="Registre mensuel" />
      <ComingSoon
        title="Registre mensuel de présence"
        description="Lecture selon la matrice ERP-38. L’envoi officiel sera réservé à l’administration."
      />
    </>
  );
}