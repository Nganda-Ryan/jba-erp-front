import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { UserDetailClient } from "./UserDetailClient";

export default async function DirectoryUserPage({
  params,
}: {
  params: Promise<{ userId: string }>;
}) {
  const { userId } = await params;
  return (
    <>
      <PageBreadcrumb
        pageTitle="Fiche collaborateur"
        pageDescription="Identité et rattachement. Pas de salaire ni d’IBAN."
        trail={[{ label: "Annuaire", href: "/directory" }]}
      />
      <UserDetailClient userId={userId} />
    </>
  );
}
