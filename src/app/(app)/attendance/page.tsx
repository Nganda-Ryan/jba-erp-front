import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ userId?: string }>;
}) {
  const params = await searchParams;
  await requireRouteAccess(
    params.userId ? "attendanceOther" : "attendanceSelf",
  );

  return (
    <>
      <PageBreadcrumb pageTitle="Ma présence" />
      <ComingSoon
        title="Présence"
        description="Aujourd’hui, historique et mes horaires. Module attendance à venir."
      />
    </>
  );
}