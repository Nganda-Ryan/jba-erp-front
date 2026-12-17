"use client";

import { List, Network } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { OrganizationChartTab } from "@/components/features/organization/chart/OrganizationChartTab";
import { PeopleDirectoryClient } from "@/components/features/people/PeopleDirectoryClient";
import { t } from "@/i18n/t";

export default function PeoplePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get("view") === "chart" ? "chart" : "list";

  useEffect(() => {
    if (searchParams.get("tab") !== "departments") return;
    const departmentId = searchParams.get("departmentId");
    const suffix = departmentId ? `?departmentId=${encodeURIComponent(departmentId)}` : "";
    router.replace(`/admin/departments${suffix}`);
  }, [router, searchParams]);

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("people.title")}
        showTrail={false}
        pageDescription={t("people.description")}
      />

      <QueryTabNav
        ariaLabel={t("people.view.nav")}
        activeId={view}
        tabs={[
          { id: "list", label: t("people.view.list"), href: "/people", icon: List },
          {
            id: "chart",
            label: t("people.view.chart"),
            href: "/people?view=chart",
            icon: Network,
          },
        ]}
      />

      {view === "chart" ? <OrganizationChartTab /> : <PeopleDirectoryClient />}
    </div>
  );
}
