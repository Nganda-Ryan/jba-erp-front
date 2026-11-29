import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { t } from "@/i18n/t";
import { UserDetailClient } from "@/app/(app)/directory/[userId]/UserDetailClient";

export default async function PeopleUserPage({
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
        trail={[{ label: t("people.title"), href: "/people" }]}
      />
      <UserDetailClient userId={userId} />
    </>
  );
}