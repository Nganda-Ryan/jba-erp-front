"use client";

import { useSearchParams } from "next/navigation";

import { AdminAbacRulesPanel } from "@/components/features/admin/access/AdminAbacRulesPanel";
import { AdminAccessReviewPanel } from "@/components/features/admin/access/AdminAccessReviewPanel";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { t } from "@/i18n/t";

const ACCESS_TABS = [
  {
    id: "review",
    href: "/admin/access",
  },
  {
    id: "abac",
    href: "/admin/access?tab=abac",
  },
] as const;

export function AdminAccessClient() {
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "abac" ? "abac" : "review";

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel={t("admin.access.tabs.navAria")}
        activeId={tab}
        tabs={ACCESS_TABS.map((item) => ({
          id: item.id,
          href: item.href,
          label:
            item.id === "review"
              ? t("admin.access.tabs.review")
              : t("admin.access.tabs.abac"),
        }))}
      />

      {tab === "abac" ? <AdminAbacRulesPanel /> : <AdminAccessReviewPanel />}
    </div>
  );
}