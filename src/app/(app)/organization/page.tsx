import { Suspense } from "react";
import type { ReactNode } from "react";
import { redirect } from "next/navigation";

import { RouteAccessFallback } from "@/components/auth/RouteAccessBoundary";

type OrganizationPageProps = {
  searchParams: Promise<{ tab?: string; departmentId?: string }>;
};

async function OrganizationRouteContent({
  searchParams,
}: OrganizationPageProps): Promise<ReactNode> {
  const params = await searchParams;
  if (params.tab === "departments") {
    const query = new URLSearchParams();
    if (params.departmentId) query.set("departmentId", params.departmentId);
    const suffix = query.toString();
    redirect(suffix ? `/admin/departments?${suffix}` : "/admin/departments");
    return null;
  }
  redirect("/people?view=chart");
  return null;
}

export default function OrganizationPage({ searchParams }: OrganizationPageProps) {
  return (
    <Suspense fallback={<RouteAccessFallback />}>
      <OrganizationRouteContent searchParams={searchParams} />
    </Suspense>
  );
}
