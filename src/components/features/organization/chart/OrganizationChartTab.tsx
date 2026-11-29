"use client";

import { useEffect, useMemo, useState } from "react";

import { DrawerDepartmentDetail } from "@/components/features/organization/departments/DrawerDepartmentDetail";
import { DrawerPoleDetail } from "@/components/features/organization/poles/DrawerPoleDetail";
import { DrawerOrgMemberQuick } from "@/components/features/organization/chart/DrawerOrgMemberQuick";
import { OrgChartCanvas } from "@/components/features/organization/chart/OrgChartCanvas";
import { OrgChartMobileAccordion } from "@/components/features/organization/chart/OrgChartMobileAccordion";
import { OrgChartToolbar } from "@/components/features/organization/chart/OrgChartToolbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useOrgTree } from "@/hooks/useOrgTree";
import { t } from "@/i18n/t";
import { getApiErrorMessage } from "@/lib/api/api-error-message";
import { buildOrgIndex } from "@/lib/org-chart/build-org-index";
import { filterOrgTree } from "@/lib/org-chart/filter-org-tree";

export function OrganizationChartTab() {
  const treeQuery = useOrgTree();
  const source = treeQuery.data?.error ? null : treeQuery.data?.data;

  const [query, setQuery] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [expandedDepartments, setExpandedDepartments] = useState<Set<string>>(new Set());
  const [expandedPoles, setExpandedPoles] = useState<Set<string>>(new Set());
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [quickOpen, setQuickOpen] = useState(false);
  const [departmentDetailId, setDepartmentDetailId] = useState<string | null>(null);
  const [poleDetailId, setPoleDetailId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!source) return null;
    return filterOrgTree(source, query, showInactive);
  }, [source, query, showInactive]);

  const index = useMemo(() => (source ? buildOrgIndex(source) : new Map()), [source]);

  const effectiveExpandedDepartments = useMemo(() => {
    const set = new Set(expandedDepartments);
    filtered?.expandedDepartmentIds.forEach((id) => set.add(id));
    return set;
  }, [expandedDepartments, filtered?.expandedDepartmentIds]);

  const effectiveExpandedPoles = useMemo(() => {
    const set = new Set(expandedPoles);
    filtered?.expandedPoleIds.forEach((id) => set.add(id));
    return set;
  }, [expandedPoles, filtered?.expandedPoleIds]);

  useEffect(() => {
    if (!source) return;
    setExpandedDepartments(new Set(source.departments.map((d) => d.id)));
    setExpandedPoles(
      new Set(source.departments.flatMap((d) => d.poles.map((p) => p.id))),
    );
  }, [source]);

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

  const treeData = source;
  const tree = filtered?.tree ?? treeData;

  function expandAll() {
    setExpandedDepartments(new Set(treeData.departments.map((d) => d.id)));
    setExpandedPoles(new Set(treeData.departments.flatMap((d) => d.poles.map((p) => p.id))));
  }

  function collapseAll() {
    setExpandedDepartments(new Set());
    setExpandedPoles(new Set());
  }

  function toggleDepartment(id: string) {
    setExpandedDepartments((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function togglePole(id: string) {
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
        showInactive={showInactive}
        onQueryChange={setQuery}
        onShowInactiveChange={setShowInactive}
        onExpandAll={expandAll}
        onCollapseAll={collapseAll}
      />

      {filtered?.hasQuery && filtered.isEmpty ? (
        <p className="text-sm text-muted-foreground" role="status">
          {t("org.chart.searchEmpty")}
        </p>
      ) : null}

      <div className="flex min-h-[480px] gap-0">
        <div className="hidden min-w-0 flex-1 flex-col md:flex">
          <OrgChartCanvas
            tree={tree}
            index={index}
            expandedDepartmentIds={effectiveExpandedDepartments}
            expandedPoleIds={effectiveExpandedPoles}
            highlightDepartmentIds={filtered?.highlightDepartmentIds ?? new Set()}
            highlightPoleIds={filtered?.highlightPoleIds ?? new Set()}
            highlightMemberIds={filtered?.highlightMemberIds ?? new Set()}
            selectedMemberId={selectedMemberId}
            zoom={zoom}
            onZoomChange={setZoom}
            onToggleDepartment={toggleDepartment}
            onTogglePole={togglePole}
            onOpenDepartment={setDepartmentDetailId}
            onOpenPole={setPoleDetailId}
            onSelectMember={selectMember}
          />
        </div>

        <OrgChartMobileAccordion
          tree={tree}
          index={index}
          highlightMemberIds={filtered?.highlightMemberIds ?? new Set()}
          selectedMemberId={selectedMemberId}
          onOpenDepartment={setDepartmentDetailId}
          onOpenPole={setPoleDetailId}
          onSelectMember={selectMember}
        />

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