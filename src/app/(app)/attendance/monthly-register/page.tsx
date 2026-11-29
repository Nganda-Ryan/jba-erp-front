import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

export default function AttendanceMonthlyRegisterPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Registre mensuel" />
      <RouteAccessBoundary access="attendanceMonthlyRead">
        <ComingSoon
          title="Registre mensuel de présence"
          description="Lecture selon la matrice ERP-38. L’envoi officiel sera réservé à l’administration."
        />
      </RouteAccessBoundary>
    </>
  );
}
