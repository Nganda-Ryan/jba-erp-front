"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Shield } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { AbacActionRulesPanel } from "@/components/features/admin/access/AbacActionRulesPanel";
import { AbacActionSidenavHeader } from "@/components/features/admin/access/AbacActionSidenavHeader";
import { SidenavLayout, type SidenavItem } from "@/components/layout/SidenavLayout";
import { Input } from "@/components/ui/input";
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

export function AdminAbacRulesPanel() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const actionFromUrl = searchParams.get("action");
  const [search, setSearch] = useState("");
  const [headerActions, setHeaderActions] = useState<ReactNode>(null);

  const actionsQuery = useAuthzActions();
  const actions = actionsQuery.data?.error ? [] : actionsQuery.data?.data ?? [];

  const filteredActions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((item) =>
      `${item.label} ${item.code} ${item.resourceTypeLabel}`.toLowerCase().includes(q),
    );
  }, [actions, search]);

  const navItems = useMemo<SidenavItem[]>(
    () =>
      filteredActions.map((item) => ({
        id: item.code,
        label: authzActionLabel(item),
        icon: Shield,
        description: t("admin.access.abac.ruleCount", undefined, {
          count: String(item.activeRuleCount),
        }),
      })),
    [filteredActions],
  );

  const selectedCode =
    actionFromUrl && navItems.some((item) => item.id === actionFromUrl)
      ? actionFromUrl
      : null;

  const activeId = selectedCode ?? "";

  useEffect(() => {
    if (!selectedCode) setHeaderActions(null);
  }, [selectedCode]);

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
    return (
      <SidenavLayout
        title={t("admin.access.abac.actionsTitle")}
        items={[
          {
            id: "loading",
            label: t("admin.access.abac.loading"),
            icon: Shield,
          },
        ]}
        activeId="loading"
        onActiveChange={() => undefined}
        minHeight="480px"
      >
        <p className="text-sm text-muted-foreground">{t("admin.access.abac.loading")}</p>
      </SidenavLayout>
    );
  }

  if (loadError) {
    return (
      <p className="rounded-xl border border-border bg-card px-4 py-6 text-sm text-destructive" role="alert">
        {loadError}
      </p>
    );
  }

  if (navItems.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <p className="text-sm text-muted-foreground">
          {search.trim()
            ? t("admin.access.abac.searchEmpty")
            : t("admin.access.abac.searchEmpty")}
        </p>
      </div>
    );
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