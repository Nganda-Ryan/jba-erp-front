"use client";

import { useState, type ReactNode } from "react";
import { Shield } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AbacActionRulesPanel } from "@/components/features/admin/access/AbacActionRulesPanel";
import { AbacActionSidenavHeader } from "@/components/features/admin/access/AbacActionSidenavHeader";
import { EmptyStatePanel } from "@/components/common/EmptyStatePanel";
import { SidenavLayout, type SidenavItem } from "@/components/layout/SidenavLayout";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthzActions } from "@/hooks/useAuthzPolicies";
import { t } from "@/i18n/t";
import { authzActionLabel } from "@/lib/abac/presentation";
import { getApiErrorMessage } from "@/lib/api/api-error-message";

function AbacIntro() {
  return (
    <div className="space-y-2 text-sm text-muted-foreground">
      <p>{t("admin.access.abac.introRbac")}</p>
      <p>{t("admin.access.abac.introAbac")}</p>
    </div>
  );
}

function AdminAbacRulesSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-xl border border-border bg-card"
      role="status"
      aria-label={t("layout.loading")}
    >
      <div className="flex min-h-[480px]">
        <aside className="hidden w-64 shrink-0 space-y-2 border-r border-border px-3 py-4 md:block">
          <Skeleton className="mb-3 h-9 w-full rounded-md" />
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-16 w-full rounded-lg" />
          ))}
        </aside>
        <div className="min-w-0 flex-1 space-y-3 p-4">
          <Skeleton className="h-6 w-48 max-w-full rounded-md" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
        </div>
      </div>
    </div>
  );
}

export function AdminAbacRulesPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const actionFromUrl = searchParams.get("action");
  const [search, setSearch] = useState("");
  const [headerActions, setHeaderActions] = useState<ReactNode>(null);

  const actionsQuery = useAuthzActions();
  const actions = actionsQuery.data?.error ? [] : actionsQuery.data?.data ?? [];
  const searchTerm = search.trim().toLowerCase();
  const filteredActions = searchTerm
    ? actions.filter((item) =>
        `${item.label} ${item.code} ${item.resourceTypeLabel}`
          .toLowerCase()
          .includes(searchTerm),
      )
    : actions;
  const navItems: SidenavItem[] = filteredActions.map((item) => ({
    id: item.code,
    label: authzActionLabel(item),
    icon: Shield,
    description: t("admin.access.abac.ruleCount", undefined, {
      count: String(item.activeRuleCount),
    }),
  }));

  const selectedCode =
    actionFromUrl && navItems.some((item) => item.id === actionFromUrl)
      ? actionFromUrl
      : null;

  const activeId = selectedCode ?? "";

  const loadError =
    actionsQuery.data?.error === true
      ? getApiErrorMessage(actionsQuery.data, t("admin.access.abac.loadError"))
      : actionsQuery.isError
        ? t("admin.access.abac.loadError")
        : null;

  function selectAction(code: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", "abac");
    params.set("action", code);
    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  const sidebarHeader = (
    <div className="flex flex-col gap-2">
      <Input
        type="search"
        className="min-h-9"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t("admin.access.abac.searchActions")}
        aria-label={t("admin.access.abac.searchActions")}
      />
    </div>
  );

  if (actionsQuery.isPending) {
    return <AdminAbacRulesSkeleton />;
  }

  if (loadError) {
    return (
      <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-destructive" role="alert">
        {loadError}
      </p>
    );
  }

  if (navItems.length === 0) {
    return <EmptyStatePanel message={t("admin.access.abac.searchEmpty")} />;
  }

  return (
    <SidenavLayout
      title={t("admin.access.abac.actionsTitle")}
      items={navItems}
      activeId={activeId}
      onActiveChange={selectAction}
      sidebarHeader={sidebarHeader}
      headerTitle={
        selectedCode ? (
          <AbacActionSidenavHeader actionCode={selectedCode} />
        ) : (
          t("admin.access.abac.rulesTitle")
        )
      }
      headerActions={selectedCode ? headerActions : undefined}
      minHeight="480px"
    >
      {selectedCode ? (
        <AbacActionRulesPanel
          actionCode={selectedCode}
          onHeaderActions={setHeaderActions}
        />
      ) : (
        <AbacIntro />
      )}
    </SidenavLayout>
  );
}