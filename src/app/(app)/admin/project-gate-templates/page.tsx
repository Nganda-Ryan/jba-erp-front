"use client";

import { useSearchParams } from "next/navigation";

import { Guard } from "@/components/auth/Guard";
import PageBreadcrumb from "@/components/common/PageBreadcrumb";
import {
  QueryTabNav,
  QueryTabNavSkeleton,
  type QueryTab,
} from "@/components/common/QueryTabNav";
import { ProjectGateDefinitionsClient } from "@/components/features/settings/gate-templates/ProjectGateDefinitionsClient";
import { ProjectGateTemplatesClient } from "@/components/features/settings/gate-templates/ProjectGateTemplatesClient";
import { Skeleton } from "@/components/ui/skeleton";
import { useCan, useCanAccess } from "@/hooks/useCan";
import { t } from "@/i18n/t";
import { CATALOG_PERMISSION } from "@/lib/rbac/catalog-permission-codes";

const GATE_TEMPLATE_TABS: QueryTab[] = [
  {
    id: "configuration",
    label: t("admin.gateTemplates.tab.configuration"),
    href: "/admin/project-gate-templates?tab=configuration",
  },
  {
    id: "gates",
    label: t("admin.gateTemplates.tab.gates"),
    href: "/admin/project-gate-templates?tab=gates",
  },
];

function AdminProjectGateTemplatesSkeleton() {
  return (
    <div
      className="flex flex-col gap-3"
      role="status"
      aria-label={t("layout.loading")}
    >
      <QueryTabNavSkeleton tabCount={2} />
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

export default function AdminProjectGateTemplatesPage() {
  const searchParams = useSearchParams();
  const access = useCanAccess(CATALOG_PERMISSION.projectGateTemplatesRead);
  const canWrite = useCan(CATALOG_PERMISSION.projectGateTemplatesWrite);
  const activeId = searchParams.get("tab") === "gates" ? "gates" : "configuration";

  return (
    <div className="flex flex-col gap-3">
      <PageBreadcrumb
        pageTitle={t("admin.gateTemplates.pageTitle")}
        pageDescription={t("admin.gateTemplates.pageDescription")}
      />

      <Guard
        loaded={access.loaded}
        allowed={access.allowed}
        loading={<AdminProjectGateTemplatesSkeleton />}
        fallback={
          <p className="text-sm text-destructive" role="alert">
            {t("errors.screen.forbidden")}
          </p>
        }
      >
        <QueryTabNav
          variant="detail"
          ariaLabel={t("admin.gateTemplates.tabsLabel")}
          tabs={GATE_TEMPLATE_TABS}
          activeId={activeId}
        />
        {activeId === "gates" ? (
          <ProjectGateDefinitionsClient canWrite={canWrite} />
        ) : (
          <ProjectGateTemplatesClient canWrite={canWrite} />
        )}
      </Guard>
    </div>
  );
}
