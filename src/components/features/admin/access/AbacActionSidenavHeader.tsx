"use client";

import { CircleHelp } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useAuthzActions, useAuthzPolicies } from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import { authzActionLabel } from "@/lib/abac/presentation";

export function AbacActionSidenavHeader({ actionCode }: { actionCode: string }) {
  const actionsQuery = useAuthzActions();
  const actions = actionsQuery.data?.error ? [] : actionsQuery.data?.data ?? [];
  const selectedAction = actions.find((item) => item.code === actionCode) ?? null;

  const policiesQuery = useAuthzPolicies(actionCode);
  const policies = policiesQuery.data?.error ? [] : policiesQuery.data?.data ?? [];
  const enforcedAllowCount = policies.filter(
    (policy) => policy.effect === "ALLOW" && policy.isActive && policy.mode === "ENFORCE",
  ).length;

  if (!selectedAction) {
    return (
      <span className="truncate text-sm font-semibold">{t("admin.access.abac.rulesTitle")}</span>
    );
  }

  const accessSummary =
    enforcedAllowCount > 0
      ? t("admin.access.abac.restricted", undefined, { count: String(enforcedAllowCount) })
      : t("admin.access.abac.open");

  return (
    <div className="min-w-0 flex-1">
      <div className="flex min-w-0 items-center gap-1">
        <span className="min-w-0 truncate text-sm font-semibold text-foreground">
          {authzActionLabel(selectedAction)}
        </span>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="shrink-0 text-muted-foreground hover:text-foreground"
              aria-label={accessSummary}
            >
              <CircleHelp size={14} aria-hidden />
            </button>
          </TooltipTrigger>
          <TooltipContent
            sideOffset={6}
            className="z-[100010] flex w-72 max-w-sm flex-col items-start gap-1.5 rounded-lg border border-border bg-popover px-3 py-2.5 text-left text-xs text-popover-foreground shadow-md"
          >
            <p className="font-medium leading-snug">{accessSummary}</p>
            <p className="leading-relaxed text-muted-foreground">
              {t("admin.access.abac.decisionOrder")}
            </p>
          </TooltipContent>
        </Tooltip>
      </div>
      <p className="truncate text-xs text-muted-foreground">
        {t("admin.access.abac.resource")} : {selectedAction.resourceTypeLabel}
      </p>
    </div>
  );
}