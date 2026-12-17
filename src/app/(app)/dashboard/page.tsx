import type { Metadata } from "next";

import { RouteAccessBoundary } from "@/components/auth/RouteAccessBoundary";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { DashboardAlertsClient } from "@/components/features/dashboard/DashboardAlertsClient";
import { t } from "@/i18n/t";

export const metadata: Metadata = {
  title: `${t("nav.dashboard")} | JBA Digital`,
};

export default function DashboardPage() {
  return (
    <div className="space-y-4">
      <PageBreadcrumb
        pageTitle={t("nav.dashboard")}
        pageDescription={t("pilotage.description")}
        homeHref="/routine"
      />
      <RouteAccessBoundary access="dashboard">
        <DashboardAlertsClient />
      </RouteAccessBoundary>
    </div>
  );
}