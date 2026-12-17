"use client";

import { useSearchParams } from "next/navigation";

import { QueryTabNav } from "@/components/common/QueryTabNav";
import { ProjectGateDefinitionsClient } from "@/components/features/settings/gate-templates/ProjectGateDefinitionsClient";
import { ProjectGateTemplatesClient } from "@/components/features/settings/gate-templates/ProjectGateTemplatesClient";
import { t } from "@/i18n/t";

const TABS = [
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
] as const;

export function ProjectGateTemplatesPageClient() {
  const searchParams = useSearchParams();
  const activeId = searchParams.get("tab") === "gates" ? "gates" : "configuration";

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        variant="detail"
        ariaLabel={t("admin.gateTemplates.tabsLabel")}
        tabs={TABS}
        activeId={activeId}
      />
      {activeId === "gates" ? <ProjectGateDefinitionsClient /> : <ProjectGateTemplatesClient />}
    </div>
  );
}
