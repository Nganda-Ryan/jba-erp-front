"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { AdminAbacRulesPanel } from "@/components/features/admin/access/AdminAbacRulesPanel";
import { AdminAccessReviewPanel } from "@/components/features/admin/access/AdminAccessReviewPanel";
import { AdminRolesClient } from "@/components/features/admin/roles/AdminRolesClient";
import { QueryTabNav } from "@/components/common/QueryTabNav";
import { hasSomeRole, ROLE } from "@/lib/rbac/roles";
import { useSessionRoles } from "@/store/sessionUserStore";
import { t } from "@/i18n/t";

const ROLE_CATALOG_ROLES = [ROLE.SYS_ADMIN, ROLE.GERANT] as const;

type AccessTabId = "roles" | "abac" | "review";

function parseTab(raw: string | null, canOpenRoles: boolean): AccessTabId {
  if (raw === "abac") return "abac";
  if (raw === "review") return "review";
  if (raw === "roles" && canOpenRoles) return "roles";
  return canOpenRoles ? "roles" : "review";
}

export function AdminAccessClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionRoles = useSessionRoles();
  const canOpenRoles = hasSomeRole(sessionRoles, ROLE_CATALOG_ROLES);

  const tab = parseTab(searchParams.get("tab"), canOpenRoles);

  const tabs = useMemo(() => {
    const items: { id: AccessTabId; href: string; label: string }[] = [];
    if (canOpenRoles) {
      items.push({
        id: "roles",
        href: "/admin/access?tab=roles",
        label: t("admin.access.tabs.roles"),
      });
    }
    items.push(
      {
        id: "abac",
        href: "/admin/access?tab=abac",
        label: t("admin.access.tabs.abac"),
      },
      {
        id: "review",
        href: "/admin/access?tab=review",
        label: t("admin.access.tabs.review"),
      },
    );
    return items;
  }, [canOpenRoles]);

  useEffect(() => {
    if (searchParams.get("tab") === "roles" && !canOpenRoles) {
      router.replace("/admin/access?tab=review", { scroll: false });
    }
  }, [canOpenRoles, router, searchParams]);

  return (
    <div className="flex flex-col gap-3">
      <QueryTabNav
        ariaLabel={t("admin.access.tabs.navAria")}
        activeId={tab}
        tabs={tabs}
      />

      {tab === "roles" ? <AdminRolesClient /> : null}
      {tab === "abac" ? <AdminAbacRulesPanel /> : null}
      {tab === "review" ? <AdminAccessReviewPanel /> : null}
    </div>
  );
}