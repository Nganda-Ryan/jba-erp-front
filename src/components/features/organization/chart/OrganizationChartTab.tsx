"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { DrawerDepartmentDetail } from "@/components/features/organization/departments/DrawerDepartmentDetail";
import { DrawerPoleDetail } from "@/components/features/organization/poles/DrawerPoleDetail";
import { DrawerOrgMemberQuick } from "@/components/features/organization/chart/DrawerOrgMemberQuick";
import { OrgChartFlow } from "@/components/features/organization/chart/OrgChartFlow";
import { OrgChartListTree } from "@/components/features/organization/chart/OrgChartListTree";
import { OrgChartPeopleTable } from "@/components/features/organization/chart/OrgChartPeopleTable";
import { OrgChartMobileAccordion } from "@/components/features/organization/chart/OrgChartMobileAccordion";
import { OrgChartToolbar } from "@/components/features/organization/chart/OrgChartToolbar";
import { Button } from "@/components/ui/button";
import type { Option } from "@/components/ui/combobox";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrgTree } from "@/hooks/useOrgTree";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { buildOrgIndex } from "@/lib/org-chart/build-org-index";
import { expandedSetsForLevel } from "@/lib/org-chart/chart-level";
import { filterOrgTree } from "@/lib/org-chart/filter-org-tree";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

const EMPTY_ORG_TREE: OrgTreeDto = { departments: [], unassignedMembers: [] };

export function OrganizationChartTab() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const requestedView = searchParams.get("chartView");
  const view = requestedView === "list" || requestedView === "table" ? requestedView : "tree";
  const treeQuery = useOrgTree();
  const source = treeQuery.data?.error ? null : treeQuery.data?.data;

  const [query, setQuery] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [chartLevel, setChartLevel] = useState(2);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());
  const [expandedPoles, setExpandedPoles] = useState<Set<string>>(new Set());
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const [departmentDetailId, setDepartmentDetailId] = useState<string | null>(null);
  const [poleDetailId, setPoleDetailId] = useState<string | null>(null);

  const index = useMemo(() => (source ? buildOrgIndex(source) : new Map()), [source]);

  const filtered = useMemo(() => {
    if (!source) return null;
    return filterOrgTree(source, query, false, departmentId, index);
  }, [source, query, departmentId, index]);

  const searchActive = Boolean(filtered?.hasQuery);
  const treeData = source ?? EMPTY_ORG_TREE;
  const tree = filtered?.tree ?? treeData;
  const chartTree = useMemo(
    (): OrgTreeDto => ({
      departments: tree.departments,
      unassignedMembers: [],
    }),
    [tree],
  );
  const flatIndex = useMemo(() => buildOrgIndex(tree), [tree]);
  const people = useMemo(() => Array.from(flatIndex.values()), [flatIndex]);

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

  const [expandedSyncedSource, setExpandedSyncedSource] = useState(source);
  if (source !== expandedSyncedSource) {
    setExpandedSyncedSource(source);
    if (source) {
      const { departmentIds, poleIds } = expandedSetsForLevel(chartLevel, source);
      setExpandedDepartments(departmentIds);
      setExpandedPoles(poleIds);
    }
  }

  function applyChartLevel(level: number) {
    setChartLevel(level);
    const { departmentIds, poleIds } = expandedSetsForLevel(level, treeData);
    setExpandedDepartments(departmentIds);
    setExpandedPoles(poleIds);
  }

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
    const params = new URLSearchParams(searchParams.toString());
    if (nextView === "tree") params.delete("chartView");
    else params.set("chartView", nextView);
    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }

  function toggleDepartment(id: string) {
    setChartLevel(-1);
    setExpandedDepartments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function togglePole(id: string) {
    setChartLevel(-1);
    setExpandedPoles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function selectMember(userId: string) {
    setSelectedMemberId(userId);
    setQuickOpen(true);
  }

  const selectedPerson = selectedMemberId ? index.get(selectedMemberId) ?? null : null;

  return (
    <div className="flex flex-col gap-3">
      <OrgChartToolbar
        query={query}
        view={view}
        departmentId={departmentId}
        departmentOptions={departmentOptions}
        chartLevel={chartLevel}
        onViewChange={setView}
        onDepartmentChange={setDepartmentId}
        onQueryChange={(value) => {
          setQuery(value);
          if (value.trim()) {
            setChartLevel(-1);
          }
        }}
        onLevelChange={applyChartLevel}
      />

      {filtered?.isEmpty ? (
        <p className="text-sm text-muted-foreground" role="status">
          {t("org.chart.searchEmpty")}
        </p>
      ) : null}

      <div className="flex min-h-[480px] min-w-0 gap-0">
        {view === "tree" ? (
          <>
            <div className="hidden min-w-0 flex-1 flex-col md:flex">
              <OrgChartFlow
                tree={chartTree}
                index={index}
                expandedDepartmentIds={effectiveExpandedDepartments}
                expandedPoleIds={effectiveExpandedPoles}
                highlightDepartmentIds={filtered?.highlightDepartmentIds ?? new Set()}
                highlightPoleIds={filtered?.highlightPoleIds ?? new Set()}
                highlightMemberIds={filtered?.highlightMemberIds ?? new Set()}
                selectedMemberId={selectedMemberId}
                onToggleDepartment={toggleDepartment}
                onTogglePole={togglePole}
                onOpenDepartment={setDepartmentDetailId}
                onOpenPole={setPoleDetailId}
                onSelectMember={selectMember}
              />
            </div>
            <OrgChartMobileAccordion
              tree={chartTree}
              index={index}
              highlightMemberIds={filtered?.highlightMemberIds ?? new Set()}
              selectedMemberId={selectedMemberId}
              onOpenDepartment={setDepartmentDetailId}
              onOpenPole={setPoleDetailId}
              onSelectMember={selectMember}
            />
          </>
        ) : view === "list" ? (
          <OrgChartListTree
            tree={chartTree}
            index={index}
            onOpenDepartment={setDepartmentDetailId}
            onOpenPole={setPoleDetailId}
            onSelectMember={selectMember}
          />
        ) : (
          <OrgChartPeopleTable people={people} index={index} onSelect={selectMember} />
        )}

        <div className="hidden shrink-0 lg:block">
          <DrawerOrgMemberQuick
            person={selectedPerson}
            index={index}
            open={quickOpen}
            onOpenChange={setQuickOpen}
            variant="panel"
          />
        </div>
      </div>

      <div className="lg:hidden">
        <DrawerOrgMemberQuick
          person={selectedPerson}
          index={index}
          open={quickOpen}
          onOpenChange={setQuickOpen}
          variant="drawer"
        />
      </div>

      <DrawerDepartmentDetail
        open={Boolean(departmentDetailId)}
        departmentId={departmentDetailId}
        onOpenChange={(open) => {
          if (!open) setDepartmentDetailId(null);
        }}
        onEdit={() => setDepartmentDetailId(null)}
        onDeleted={() => setDepartmentDetailId(null)}
        onMissing={() => setDepartmentDetailId(null)}
      />

      <DrawerPoleDetail
        open={Boolean(poleDetailId)}
        poleId={poleDetailId}
        onOpenChange={(open) => {
          if (!open) setPoleDetailId(null);
        }}
        onEdit={() => setPoleDetailId(null)}
        onDeleted={() => setPoleDetailId(null)}
        onMissing={() => setPoleDetailId(null)}
      />
    </div>
  );
}
