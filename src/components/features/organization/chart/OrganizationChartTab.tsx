"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  useCallback,
  useDeferredValue,
  useMemo,
  useState,
} from "react";

import { OrgChartToolbar } from "@/components/features/organization/chart/OrgChartToolbar";
import { Button } from "@/components/ui/button";
import type { Option } from "@/components/ui/combobox";
import { Skeleton } from "@/components/ui/skeleton";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { useOrgTree } from "@/hooks/useOrgTree";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { replaceSearchParams } from "@/lib/navigation/replace-search-params";
import { buildOrgIndex } from "@/lib/org-chart/build-org-index";
import { expandedSetsForLevel } from "@/lib/org-chart/chart-level";
import { filterOrgTree } from "@/lib/org-chart/filter-org-tree";
import type { DepartmentDetailDto } from "@/types/dto/organization/departments.dto";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

const OrgChartFlow = dynamic(
  () =>
    import("@/components/features/organization/chart/OrgChartFlow").then(
      (module) => module.OrgChartFlow,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[640px] w-full flex-1" />,
  },
);
const OrgChartListTree = dynamic(
  () =>
    import("@/components/features/organization/chart/OrgChartListTree").then(
      (module) => module.OrgChartListTree,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[480px] w-full" />,
  },
);
const OrgChartPeopleTable = dynamic(
  () =>
    import("@/components/features/organization/chart/OrgChartPeopleTable").then(
      (module) => module.OrgChartPeopleTable,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[480px] w-full" />,
  },
);
const OrgChartMobileAccordion = dynamic(
  () =>
    import("@/components/features/organization/chart/OrgChartMobileAccordion").then(
      (module) => module.OrgChartMobileAccordion,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[480px] w-full" />,
  },
);
const DrawerOrgMemberQuick = dynamic(
  () =>
    import("@/components/features/organization/chart/DrawerOrgMemberQuick").then(
      (module) => module.DrawerOrgMemberQuick,
    ),
  { ssr: false },
);
const DrawerDepartmentDetail = dynamic(
  () =>
    import("@/components/features/organization/departments/DrawerDepartmentDetail").then(
      (module) => module.DrawerDepartmentDetail,
    ),
  { ssr: false },
);

const EMPTY_ORG_TREE: OrgTreeDto = { departments: [], unassignedMembers: [] };
const EMPTY_SET = new Set<string>();

export function OrganizationChartTab() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedView = searchParams.get("chartView");
  const view = requestedView === "list" || requestedView === "table" ? requestedView : "tree";
  const isDesktopLayout = useMediaQuery("(min-width: 768px)");
  const isLargeLayout = useMediaQuery("(min-width: 1024px)");

  const treeQuery = useOrgTree();
  const source = treeQuery.data?.error ? null : treeQuery.data?.data;

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const [departmentId, setDepartmentId] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [chartLevel, setChartLevel] = useState(2);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());
  const [expandedPoles, setExpandedPoles] = useState<Set<string>>(new Set());
  const [expansionsInitialized, setExpansionsInitialized] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const [departmentDetailId, setDepartmentDetailId] = useState<string | null>(null);

  const openPole = useCallback(
    (poleId: string) => {
      router.push(`/poles/${poleId}`);
    },
    [router],
  );

  const index = useMemo(
    () => (source ? buildOrgIndex(source) : new Map()),
    [source],
  );

  const filtered = useMemo(() => {
    if (!source) return null;
    return filterOrgTree(source, deferredQuery, showInactive, departmentId, index);
  }, [source, deferredQuery, showInactive, departmentId, index]);

  const searchActive = Boolean(filtered?.hasQuery);
  const treeData = source ?? EMPTY_ORG_TREE;
  const tree = filtered?.tree ?? treeData;
  const chartTree = useMemo(
    (): OrgTreeDto => ({
      departments: tree.departments,
      unassignedMembers: tree.unassignedMembers,
    }),
    [tree],
  );
  const people = useMemo(() => {
    if (view !== "table" || !filtered) return [];
    return Array.from(buildOrgIndex(filtered.tree).values());
  }, [view, filtered]);

  const effectiveExpandedDepartments = useMemo(() => {
    if (searchActive) {
      return new Set(filtered?.expandedDepartmentIds);
    }
    const set = new Set(expandedDepartments);
    filtered?.expandedDepartmentIds.forEach((id) => set.add(id));
    return set;
  }, [expandedDepartments, filtered?.expandedDepartmentIds, searchActive]);

  const effectiveExpandedPoles = useMemo(() => {
    if (searchActive) {
      return new Set(filtered?.expandedPoleIds);
    }
    const set = new Set(expandedPoles);
    filtered?.expandedPoleIds.forEach((id) => set.add(id));
    return set;
  }, [expandedPoles, filtered?.expandedPoleIds, searchActive]);

  // Initialize expansions on the first loaded tree only; a background refetch
  // returns a new object and must not reset the user's manual toggles.
  if (source && !expansionsInitialized) {
    setExpansionsInitialized(true);
    const { departmentIds, poleIds } = expandedSetsForLevel(chartLevel, source);
    setExpandedDepartments(departmentIds);
    setExpandedPoles(poleIds);
  }

  const applyChartLevel = useCallback(
    (level: number) => {
      setChartLevel(level);
      const { departmentIds, poleIds } = expandedSetsForLevel(level, treeData);
      setExpandedDepartments(departmentIds);
      setExpandedPoles(poleIds);
    },
    [treeData],
  );

  const toggleDepartment = useCallback((id: string) => {
    setChartLevel(-1);
    setExpandedDepartments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const togglePole = useCallback((id: string) => {
    setChartLevel(-1);
    setExpandedPoles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectMember = useCallback((userId: string) => {
    setSelectedMemberId(userId);
    setQuickOpen(true);
  }, []);

  const initialDepartment = useMemo<DepartmentDetailDto | null>(() => {
    if (!departmentDetailId || !source) return null;
    const department = source.departments.find(
      (item) => item.id === departmentDetailId,
    );
    if (!department) return null;
    const head = department.headUserId ? index.get(department.headUserId) : undefined;
    const headFullName = department.headName ?? head?.fullName ?? null;
    return {
      id: department.id,
      code: department.code,
      name: department.name,
      headUserId: department.headUserId,
      createdAt: "",
      updatedAt: "",
      head:
        department.headUserId && headFullName
          ? {
              id: department.headUserId,
              firstName: headFullName.split(" ")[0] ?? "",
              lastName: headFullName.split(" ").slice(1).join(" "),
              fullName: headFullName,
              email: head?.email ?? "",
              isActive: head?.isActive ?? true,
            }
          : null,
      poles: department.poles.map((pole) => ({
        id: pole.id,
        code: pole.code,
        name: pole.name,
        departmentId: department.id,
        leadUserId: pole.leadUserId,
        leadName: pole.leadName ?? null,
        memberCount: pole.members.length,
      })),
    };
  }, [departmentDetailId, source, index]);

  if (treeQuery.isPending) {
    return <Skeleton className="h-[480px] w-full" />;
  }

  if (!source || treeQuery.data?.error) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center" role="alert">
        <p className="text-sm text-destructive">
          {getApiErrorMessage(treeQuery.data, t("org.chart.loadError"))}
        </p>
        <Button
          type="button"
          className="mt-4"
          variant="outline"
          onClick={() => void treeQuery.refetch()}
        >
          {t("org.chart.errorRetry")}
        </Button>
      </div>
    );
  }

  const departmentOptions: Option[] = [
    { value: "", label: t("org.chart.filter.allDepartments") },
    ...treeData.departments.map((department) => ({
      value: department.id,
      label: department.name,
      keywords: [department.code],
    })),
  ];

  function setView(nextView: "tree" | "list" | "table") {
    replaceSearchParams(pathname, {
      chartView: nextView === "tree" ? null : nextView,
    });
  }

  const selectedPerson = selectedMemberId ? index.get(selectedMemberId) ?? null : null;
  const quickPanel = (
    <DrawerOrgMemberQuick
      person={selectedPerson}
      index={index}
      open={quickOpen}
      onOpenChange={setQuickOpen}
      variant={isLargeLayout ? "panel" : "drawer"}
    />
  );

  return (
    <div className="flex flex-col gap-3">
      <OrgChartToolbar
        query={query}
        view={view}
        departmentId={departmentId}
        departmentOptions={departmentOptions}
        chartLevel={chartLevel}
        showInactive={showInactive}
        onViewChange={setView}
        onDepartmentChange={setDepartmentId}
        onQueryChange={(value) => {
          setQuery(value);
          if (value.trim()) {
            setChartLevel(-1);
          }
        }}
        onLevelChange={applyChartLevel}
        onShowInactiveChange={setShowInactive}
      />

      {filtered?.isEmpty ? (
        <p className="text-sm text-muted-foreground" role="status">
          {t("org.chart.searchEmpty")}
        </p>
      ) : null}

      <div className="flex min-h-[480px] min-w-0 gap-0">
        {view === "tree" ? (
          isDesktopLayout ? (
            <div className="flex min-w-0 flex-1 flex-col">
              <OrgChartFlow
                tree={chartTree}
                index={index}
                expandedDepartmentIds={effectiveExpandedDepartments}
                expandedPoleIds={effectiveExpandedPoles}
                highlightDepartmentIds={filtered?.highlightDepartmentIds ?? EMPTY_SET}
                highlightPoleIds={filtered?.highlightPoleIds ?? EMPTY_SET}
                highlightMemberIds={filtered?.highlightMemberIds ?? EMPTY_SET}
                selectedMemberId={selectedMemberId}
                onToggleDepartment={toggleDepartment}
                onTogglePole={togglePole}
                onOpenDepartment={setDepartmentDetailId}
                onOpenPole={openPole}
                onSelectMember={selectMember}
              />
            </div>
          ) : (
            <OrgChartMobileAccordion
              tree={chartTree}
              index={index}
              expandedDepartmentIds={effectiveExpandedDepartments}
              expandedPoleIds={effectiveExpandedPoles}
              highlightMemberIds={filtered?.highlightMemberIds ?? EMPTY_SET}
              selectedMemberId={selectedMemberId}
              onToggleDepartment={toggleDepartment}
              onTogglePole={togglePole}
              onOpenDepartment={setDepartmentDetailId}
              onSelectMember={selectMember}
            />
          )
        ) : view === "list" ? (
          <OrgChartListTree
            tree={chartTree}
            index={index}
            onOpenDepartment={setDepartmentDetailId}
            onOpenPole={openPole}
            onSelectMember={selectMember}
          />
        ) : (
          <OrgChartPeopleTable people={people} index={index} onSelect={selectMember} />
        )}

        {isLargeLayout ? (
          <div className="hidden shrink-0 lg:block">{quickPanel}</div>
        ) : null}
      </div>

      {!isLargeLayout ? <div className="lg:hidden">{quickPanel}</div> : null}

      <DrawerDepartmentDetail
        open={Boolean(departmentDetailId)}
        departmentId={departmentDetailId}
        initialDepartment={initialDepartment}
        onOpenChange={(open) => {
          if (!open) setDepartmentDetailId(null);
        }}
        onEdit={() => setDepartmentDetailId(null)}
        onDeleted={() => setDepartmentDetailId(null)}
        onMissing={() => setDepartmentDetailId(null)}
      />
    </div>
  );
}
