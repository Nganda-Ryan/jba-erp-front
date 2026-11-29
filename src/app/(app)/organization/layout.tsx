import type { Metadata } from "next";

import { requireRouteAccess } from "@/lib/rbac/require-route-access";

export const metadata: Metadata = {
  title: "Organisation | JBA Digital",
};

export default async function OrganizationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireRouteAccess("orgChartRead");
  return children;
}