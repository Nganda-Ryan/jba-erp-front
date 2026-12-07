"use client";

import { List, Network } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { OrganizationChartTab } from "@/components/features/organization/chart/OrganizationChartTab";
import { PeopleDirectoryClient } from "@/components/features/people/PeopleDirectoryClient";
import { t } from "@/i18n/t";

const PEOPLE_VIEW_TABS = [
  { id: "list", labelKey: "people.view.list", href: "/people", icon: List },
  {
    id: "chart",
    labelKey: "people.view.chart",
    href: "/people?view=chart",
    icon: Network,
  },
] as const;

export default function PeoplePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const view = searchParams.get("view") === "chart" ? "chart" : "list";

  const [listTotal, setListTotal] = useState<number | null>(null);
  const [listError, setListError] = useState<string | null>(null);

  useEffect(() => {
    if (searchParams.get("tab") !== "departments") return;
    const query = new URLSearchParams();
    const departmentId = searchParams.get("departmentId");
    if (departmentId) query.set("departmentId", departmentId);
    const suffix = query.toString();
    router.replace(suffix ? `/admin/departments?${suffix}` : "/admin/departments");
  }, [router, searchParams]);

  const handleListMeta = useCallback((total: number | null, error: string | null) => {
    setListTotal(total);
    setListError(error);
  }, []);

  const pageDescription =
    view === "chart"
      ? t("people.description")
      : listError
        ? listError
        : listTotal != null
          ? t("people.descriptionCount", undefined, { count: listTotal })
          : t("people.description");

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("people.title")}
        showTrail={false}
        pageDescription={pageDescription}
      />

      <QueryTabNav
        ariaLabel={t("people.view.nav")}
        activeId={view}
        tabs={PEOPLE_VIEW_TABS.map((tab) => ({
          id: tab.id,
          label: t(tab.labelKey),
          href: tab.href,
          icon: tab.icon,
        }))}
      />

      {view === "chart" ? (
        <OrganizationChartTab />
      ) : (
        <PeopleDirectoryClient onListMeta={handleListMeta} />
      )}

    </div>
  );
}