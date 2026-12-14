"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";

import { AbacActionList } from "@/components/features/admin/access/AbacActionList";
import { AbacActionRulesPanel } from "@/components/features/admin/access/AbacActionRulesPanel";
import { Button } from "@/components/ui/button";
import { useAuthzActions } from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import { ABAC_ACTIONS_LIST_HREF } from "@/lib/abac/abac-routes";

export function AbacActionDetailRoute() {
  const params = useParams<{ action: string }>();
  const action = typeof params.action === "string" ? params.action : "";
  if (!action) return null;
  return <AbacActionDetailClient actionCode={decodeURIComponent(action)} />;
}

export function AbacActionDetailClient({ actionCode }: { actionCode: string }) {
  const actionsQuery = useAuthzActions();
  const actions = actionsQuery.data?.error ? [] : actionsQuery.data?.data ?? [];
  const actionLabel = actions.find((item) => item.code === actionCode)?.label ?? actionCode;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 lg:hidden">
        <Button variant="outline" size="sm" className="min-h-11" asChild>
          <Link href={ABAC_ACTIONS_LIST_HREF}>
            <ArrowLeft size={16} aria-hidden />
            {t("admin.access.abac.backToActions")}
          </Link>
        </Button>
        <span className="text-sm font-medium">{actionLabel}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <aside className="hidden flex-col gap-3 lg:flex">
          <AbacActionList selectedCode={actionCode} />
        </aside>
        <AbacActionRulesPanel actionCode={actionCode} />
      </div>
    </div>
  );
}