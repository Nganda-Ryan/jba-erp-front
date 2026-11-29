"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { OrganizationChartTab } from "@/components/features/organization/chart/OrganizationChartTab";
import { OrganizationDepartmentsTab } from "@/components/features/organization/OrganizationDepartmentsTab";
import { cn } from "@/lib/utils";
import { t } from "@/i18n/t";

export function OrganizationClient() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "departments" ? "departments" : "chart";

  return (
    <div className="flex flex-col gap-3">
      <nav
        className="flex gap-1 rounded-lg border border-border bg-muted/40 p-1"
        aria-label={t("org.page.description")}
      >
        <Link
          href="/organization?tab=chart"
          className={cn(
            "min-h-11 flex-1 rounded-md px-3 py-2 text-center text-sm font-medium",
            tab === "chart" ? "bg-background shadow-sm" : "text-muted-foreground",
          )}
          aria-current={tab === "chart" ? "page" : undefined}
        >
          {t("org.chart.tab")}
        </Link>
        <Link
          href="/organization?tab=departments"
          className={cn(
            "min-h-11 flex-1 rounded-md px-3 py-2 text-center text-sm font-medium",
            tab === "departments" ? "bg-background shadow-sm" : "text-muted-foreground",
          )}
          aria-current={tab === "departments" ? "page" : undefined}
        >
          {t("org.chart.tabDepartments")}
        </Link>
      </nav>

      {tab === "chart" ? <OrganizationChartTab /> : <OrganizationDepartmentsTab />}
    </div>
  );
}