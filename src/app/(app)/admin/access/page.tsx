"use client";

import { useSearchParams } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  QueryTabNav,
  QueryTabNavSkeleton,
  type QueryTab,
} from "@/components/common/QueryTabNav";
import { AdminAbacRulesPanel } from "@/components/features/admin/access/AdminAbacRulesPanel";
import { AdminAccessReviewPanel } from "@/components/features/admin/access/AdminAccessReviewPanel";
import { AdminRolesClient } from "@/components/features/admin/roles/AdminRolesClient";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan, useCanAccess } from "@/hooks/useCan";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

function AdminAccessSkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-label={t("layout.loading")}
    >
      <QueryTabNavSkeleton tabCount={3} />
      <div className="space-y-2 rounded-xl border border-border bg-card p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Skeleton className="h-9 w-full max-w-xs rounded-md" />
          <Skeleton className="h-9 w-36 rounded-md" />
        </div>
        {Array.from({ length: 5 }, (_, index) => (
          <Skeleton key={index} className="h-10 w-full rounded-md" />
        ))}
      </div>
    </div>
  );
}

export default function AdminAccessPage() {
  const searchParams = useSearchParams();
  const rolesAccess = useCanAccess(CATALOG_PERMISSION.rolesRead);
  const canReadRoles = rolesAccess.allowed;
  const canReadAccessReviews = useCan(CATALOG_PERMISSION.accessReviewsRead);
  const canManagePolicies = useCan(CATALOG_PERMISSION.policyManage);
  const canWriteRoles = useCan(CATALOG_PERMISSION.rolesWrite);
  const canWriteAccessReviews = useCan(CATALOG_PERMISSION.accessReviewsWrite);
  const loaded = rolesAccess.loaded;
  const allowed = canReadRoles || canReadAccessReviews || canManagePolicies;

  const tabs: QueryTab[] = [];
  if (canReadRoles) {
    tabs.push({
      id: "roles",
      href: "/admin/access?tab=roles",
      label: t("admin.access.tabs.roles"),
    });
  }
  if (allowed) {
    tabs.push({
      id: "abac",
      href: "/admin/access?tab=abac",
      label: t("admin.access.tabs.abac"),
    });
  }
  if (canReadAccessReviews) {
    tabs.push({
      id: "review",
      href: "/admin/access?tab=review",
      label: t("admin.access.tabs.review"),
    });
  }

  const tabParam = searchParams.get("tab");
  const defaultTab = canReadRoles ? "roles" : canReadAccessReviews ? "review" : "abac";
  const activeTab =
    tabs.find((tab) => tab.id === tabParam) ??
    tabs.find((tab) => tab.id === defaultTab) ??
    null;

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("admin.access.page.title")}
        showTrail={false}
        pageDescription={t("admin.access.page.description")}
      />

      <Guard
        loaded={loaded}
        allowed={allowed}
        loading={<AdminAccessSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        {activeTab ? (
          <>
            <QueryTabNav
              ariaLabel={t("admin.access.tabs.navAria")}
              activeId={activeTab.id}
              tabs={tabs}
            />
            {activeTab.id === "roles" ? (
              <AdminRolesClient canWrite={canWriteRoles} />
            ) : null}
            {activeTab.id === "abac" ? <AdminAbacRulesPanel /> : null}
            {activeTab.id === "review" ? (
              <AdminAccessReviewPanel canWrite={canWriteAccessReviews} />
            ) : null}
          </>
        ) : null}
      </Guard>
    </div>
  );
}
