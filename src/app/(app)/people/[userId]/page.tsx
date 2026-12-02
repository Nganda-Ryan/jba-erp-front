import { Suspense } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { Skeleton } from "@/components/ui/skeleton";
import { t } from "@/i18n/t";
import { PeopleUserClient } from "./PeopleUserClient";

type PeopleUserPageProps = {
  params: Promise<{ userId: string }>;
};

async function PeopleUserContent({ params }: PeopleUserPageProps) {
  const { userId } = await params;
  return <PeopleUserClient userId={userId} />;
}

export default function PeopleUserPage({ params }: PeopleUserPageProps) {
  return (
    <>
      <PageBreadcrumb
        pageTitle="Fiche collaborateur"
        pageDescription="Identité et rattachement. Pas de salaire ni d’IBAN."
        trail={[{ label: t("people.title"), href: "/people" }]}
      />
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <PeopleUserContent params={params} />
      </Suspense>
    </>
  );
}
