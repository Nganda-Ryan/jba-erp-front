import { redirect } from "next/navigation";

import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";

function OrgChartRedirect() {
  redirect("/organization?tab=chart");
  return null;
}

export default function OrgChartPage() {
  return (
    <RouteAccessBoundary access="orgChartRead">
      <OrgChartRedirect />
    </RouteAccessBoundary>
  );
}
