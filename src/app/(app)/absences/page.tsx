import { Suspense } from "react";

import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

type AbsencesPageProps = {
  searchParams: Promise<{ tab?: string }>;
};

async function AbsencesContent({ searchParams }: AbsencesPageProps) {
  const params = await searchParams;
  const tab = params.tab ?? "mine";
  if (tab === "team") await requireRouteAccess("absencesTeam");
  else if (tab === "all") await requireRouteAccess("absencesAll");
  else await requireRouteAccess("absencesMine");

  return (
    <ComingSoon
      title="Absences"
      description="Mes absences, équipe et vue globale selon votre rôle."
    />
  );
}

export default function AbsencesPage(props: AbsencesPageProps) {
  return (
    <>
      <PageBreadcrumb pageTitle="Absences" />
      <Suspense fallback={<RouteAccessFallback />}>
        <AbsencesContent searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}
