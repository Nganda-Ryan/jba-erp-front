"use client";

import { List, Network } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { CatalogPageFallback } from "@/components/auth/CatalogReadGate";
import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav, type QueryTab } from "@/components/common/QueryTabNav";
import { OrganizationChartTab } from "@/components/features/organization/chart/OrganizationChartTab";
import { PeopleDirectoryClient } from "@/components/features/people/PeopleDirectoryClient";
import { ProfileAccessDenied } from "@/components/features/people/ProfileAccessDenied";
import { useCan } from "@/hooks/useCan";
import { usePermissionsLoaded } from "@/hooks/useMyPermissions";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

export default function PeoplePage() {
  const searchParams = useSearchParams();
  const loaded = usePermissionsLoaded();
  const canDirectoryRead = useCan(CATALOG_PERMISSION.directoryRead);
  const canOrgTeamRead = useCan(CATALOG_PERMISSION.orgTeamRead);
  const canList = canDirectoryRead || canOrgTeamRead;
  const canChart = useCan(CATALOG_PERMISSION.orgChartRead);
  const allowed = canList || canChart;

  const wantChart = searchParams.get("view") === "chart";
  const view = wantChart && canChart ? "chart" : canList ? "list" : "chart";

  const tabs: QueryTab[] = [];
  if (canList) {
    tabs.push({ id: "list", label: t("people.view.list"), href: "/people", icon: List });
  }
  if (canChart) {
    tabs.push({
      id: "chart",
      label: t("people.view.chart"),
      href: "/people?view=chart",
      icon: Network,
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("people.title")}
        showTrail={false}
        pageDescription={t("people.description")}
      />

      <Guard
        loaded={loaded}
        allowed={allowed}
        loading={<CatalogPageFallback />}
        fallback={<ProfileAccessDenied />}
      >
        <QueryTabNav ariaLabel={t("people.view.nav")} activeId={view} tabs={tabs} />
        {view === "chart" ? <OrganizationChartTab /> : <PeopleDirectoryClient />}
      </Guard>
    </div>
  );
}
