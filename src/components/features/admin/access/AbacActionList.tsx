"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthzActions } from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import { abacActionHref } from "@/lib/abac/abac-routes";
import { authzActionLabel } from "@/lib/abac/presentation";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { cn } from "@/lib/utils";

export function AbacActionList({ selectedCode }: { selectedCode?: string }) {
  const actionsQuery = useAuthzActions();
  const actions = actionsQuery.data?.error ? [] : actionsQuery.data?.data ?? [];
  const [search, setSearch] = useState("");

  const filteredActions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((item) =>
      `${item.label} ${item.code} ${item.resourceTypeLabel}`.toLowerCase().includes(q),
    );
  }, [actions, search]);

  const loadError =
    actionsQuery.data?.error === true
      ? getApiErrorMessage(actionsQuery.data, t("admin.access.abac.loadError"))
      : actionsQuery.isError
        ? t("admin.access.abac.loadError")
        : null;

  if (actionsQuery.isPending) {
    return (
      <div className="flex flex-col gap-3">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-16 w-full" />
      </div>
    );
  }

  if (loadError) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {loadError}
      </p>
    );
  }

  return (
    <nav aria-label={t("admin.access.abac.actionsTitle")} className="flex flex-col gap-3">
      <Input
        type="search"
        className="min-h-11 rounded-lg"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t("admin.access.abac.searchActions")}
        aria-label={t("admin.access.abac.searchActions")}
      />
      {filteredActions.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t("admin.access.abac.searchEmpty")}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filteredActions.map((item) => {
            const isSelected = selectedCode === item.code;
            return (
              <li key={item.code}>
                <Link
                  href={abacActionHref(item.code)}
                  className={cn(
                    "flex min-h-11 w-full flex-col items-start rounded-lg border px-3 py-2.5 text-left text-sm transition-colors",
                    isSelected
                      ? "border-primary bg-muted"
                      : "border-border bg-card hover:bg-muted/60",
                  )}
                  aria-current={isSelected ? "page" : undefined}
                >
                  <span className="font-medium">{authzActionLabel(item)}</span>
                  <span className="text-xs text-muted-foreground">
                    {t("admin.access.abac.ruleCount", undefined, {
                      count: String(item.activeRuleCount),
                    })}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
