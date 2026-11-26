import { ComingSoon } from "@/components/common/ComingSoon";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";

export default function TeamPage() {
  return (
    <>
      <PageBreadcrumb pageTitle="Mon équipe" />
      <ComingSoon
        title="Vue N+1"
        description="Collaborateurs rattachés au lead courant. Filtre leadUserId à brancher quand l’annuaire sera ouvert à tous."
      />
    </>
  );
}
