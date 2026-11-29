import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { PeopleUserClient } from "./PeopleUserClient";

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
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <PeopleUserClient userId={userId} />
      </Suspense>
    </>
  );
}