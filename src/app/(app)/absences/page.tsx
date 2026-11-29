import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export default async function AbsencesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const tab = params.tab ?? "mine";
  if (tab === "team") await requireRouteAccess("absencesTeam");
  else if (tab === "all") await requireRouteAccess("absencesAll");
  else await requireRouteAccess("absencesMine");

  return (
    <>
      <PageBreadcrumb pageTitle="Absences" />
      <ComingSoon
        title="Absences"
        description="Mes absences, équipe et vue globale selon votre rôle."
      />
    </>
  );
}