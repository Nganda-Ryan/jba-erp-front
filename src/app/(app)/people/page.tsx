import { Suspense } from "react";
import { redirect } from "next/navigation";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { PeopleHubClient } from "@/components/features/people/PeopleHubClient";
import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";
import { t } from "@/i18n/t";

type PeoplePageProps = {
  searchParams: Promise<{ tab?: string; departmentId?: string }>;
};

async function PeopleRouteContent({ searchParams }: PeoplePageProps) {
  const params = await searchParams;
  if (params.tab === "departments") {
    const query = new URLSearchParams();
    if (params.departmentId) query.set("departmentId", params.departmentId);
    const suffix = query.toString();
    redirect(suffix ? `/admin/departments?${suffix}` : "/admin/departments");
  }

  return <PeopleHubClient />;
}

export default function PeoplePage({ searchParams }: PeoplePageProps) {
  return (
    <>
      <PageBreadcrumb
        pageTitle={t("people.title")}
        pageDescription={t("people.description")}
      />
      <Suspense fallback={<RouteAccessFallback />}>
        <PeopleRouteContent searchParams={searchParams} />
      </Suspense>
    </>
  );
}
