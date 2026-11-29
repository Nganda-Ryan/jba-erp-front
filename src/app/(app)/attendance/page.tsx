import { Suspense } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

type AttendancePageProps = {
  searchParams: Promise<{ userId?: string }>;
};

async function AttendanceContent({ searchParams }: AttendancePageProps) {
  const params = await searchParams;
  await requireRouteAccess(
    params.userId ? "attendanceOther" : "attendanceSelf",
  );

  return (
    <ComingSoon
      title="Présence"
      description="Aujourd’hui, historique et mes horaires. Module attendance à venir."
    />
  );
}

export default function AttendancePage(props: AttendancePageProps) {
  return (
    <>
      <PageBreadcrumb pageTitle="Ma présence" />
      <Suspense fallback={<RouteAccessFallback />}>
        <AttendanceContent searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
