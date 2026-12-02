import { Suspense } from "react";
import { redirect } from "next/navigation";

import { PeoplePageClient } from "@/app/(app)/people/PeoplePageClient";
import { Skeleton } from "@/components/ui/skeleton";

type PeoplePageProps = {
  searchParams: Promise<{ tab?: string; departmentId?: string; view?: string }>;
};

async function PeopleRouteContent({ searchParams }: PeoplePageProps) {
  const params = await searchParams;
  if (params.tab === "departments") {
    const query = new URLSearchParams();
    if (params.departmentId) query.set("departmentId", params.departmentId);
    const suffix = query.toString();
    redirect(suffix ? `/admin/departments?${suffix}` : "/admin/departments");
  }

  return <PeoplePageClient />;
}

function PeoplePageFallback() {
  return (
    <div className="space-y-3" role="status" aria-label="Chargement">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-28 w-full" />
    </div>
  );
}

export default function PeoplePage({ searchParams }: PeoplePageProps) {
  return (
    <Suspense fallback={<PeoplePageFallback />}>
      <PeopleRouteContent searchParams={searchParams} />
    </Suspense>
  );
}