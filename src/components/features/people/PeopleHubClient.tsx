"use client";

import { List, Network } from "lucide-react";
import { useSearchParams } from "next/navigation";

import { QueryTabNav } from "@/components/common/QueryTabNav";
import { OrganizationChartTab } from "@/components/features/organization/chart/OrganizationChartTab";
import { PeopleDirectoryClient } from "@/components/features/people/PeopleDirectoryClient";
import { t } from "@/i18n/t";

export function PeopleHubClient() {
  const searchParams = useSearchParams();
  const view = searchParams.get("view") === "chart" ? "chart" : "list";

  return (
    <div className="flex flex-col gap-3">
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
