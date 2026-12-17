"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Background,
  Controls,
  ReactFlow,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import "./org-chart-flow.css";

import { orgChartNodeTypes } from "@/components/features/organization/chart/OrgChartFlowNodes";
import {
  OrgChartFlowActionsContext,
  OrgChartFlowHoverContext,
} from "@/components/features/organization/chart/org-chart-flow-context";
import { useTheme } from "@/context/ThemeContext";
import { t } from "@/i18n/t";
import type { OrgChartPersonIndex } from "@/lib/org-chart/build-org-index";
import {
  buildOrgFlowGraph,
  type OrgFlowNode,
} from "@/lib/org-chart/build-flow-layout";
import { orgChartPathToRoot } from "@/lib/org-chart/flow-hover-path";
import type { OrgTreeDto } from "@/types/dto/organization/org-tree.dto";

function FitViewOnStructureChange({ signature }: { signature: string }) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      void fitView({ padding: 0.2, duration: 200 });
    });
    return () => cancelAnimationFrame(frame);
  }, [signature, fitView]);

  return null;
}

export function OrgChartFlow({
  tree,
  index,
  expandedDepartmentIds,
  expandedPoleIds,
  highlightDepartmentIds,
  highlightPoleIds,
  highlightMemberIds,
  selectedMemberId,
  onToggleDepartment,
  onTogglePole,
  onOpenDepartment,
  onOpenPole,
  onSelectMember,
}: {
  tree: OrgTreeDto;
  index: Map<string, OrgChartPersonIndex>;
  expandedDepartmentIds: Set<string>;
  expandedPoleIds: Set<string>;
  highlightDepartmentIds: Set<string>;
  highlightPoleIds: Set<string>;
  highlightMemberIds: Set<string>;
  selectedMemberId: string | null;
  onToggleDepartment: (id: string) => void;
  onTogglePole: (id: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
}) {
  const { theme } = useTheme();
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);

  const graph = useMemo(
    () =>
      buildOrgFlowGraph({
        tree,
        index,
        expandedDepartmentIds,
        expandedPoleIds,
        highlightDepartmentIds,
        highlightPoleIds,
        highlightMemberIds,
        selectedMemberId,
        unassignedLabel: t("org.chart.unassigned"),
      }),
    [
      tree,
      index,
      expandedDepartmentIds,
      expandedPoleIds,
      highlightDepartmentIds,
      highlightPoleIds,
      highlightMemberIds,
      selectedMemberId,
    ],
  );

  const hoverPathIds = useMemo(
    () => (hoveredNodeId ? orgChartPathToRoot(hoveredNodeId, graph.edges) : null),
    [hoveredNodeId, graph.edges],
  );

  const structureKey = graph.nodes.map((node) => node.id).join("|");
  const [nodes, setNodes, onNodesChange] = useNodesState<OrgFlowNode>(graph.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>(graph.edges);

  useEffect(() => {
    setNodes(graph.nodes);
    setEdges(graph.edges);
  }, [graph, setEdges, setNodes]);

  useEffect(() => {
    setEdges((current) => {
      let changed = false;
      const next = current.map((edge) => {
        const onPath = hoverPathIds?.has(edge.target) ?? false;
        const dimmed = Boolean(hoverPathIds) && !onPath;
        const stroke = onPath && hoverPathIds ? "var(--primary)" : "var(--border)";
        const strokeWidth = onPath && hoverPathIds ? 2.5 : 1.5;
        const opacity = dimmed ? 0.4 : 1;
        const style = edge.style as
          | { stroke?: string; strokeWidth?: number; opacity?: number }
          | undefined;
        if (
          style?.stroke === stroke &&
          style?.strokeWidth === strokeWidth &&
          style?.opacity === opacity
        ) {
          return edge;
        }
        changed = true;
        return { ...edge, style: { stroke, strokeWidth, opacity } };
      });
      return changed ? next : current;
    });
  }, [hoverPathIds, setEdges]);

  const actions = useMemo(
    () => ({
      onToggleDepartment,
      onTogglePole,
      onOpenDepartment,
      onOpenPole,
      onSelectMember,
    }),
    [
      onOpenDepartment,
      onOpenPole,
      onSelectMember,
      onToggleDepartment,
      onTogglePole,
    ],
  );

  return (
    <OrgChartFlowActionsContext.Provider value={actions}>
      <OrgChartFlowHoverContext.Provider value={hoverPathIds}>
      <div className="org-chart-flow relative h-[640px] min-w-0 flex-1 overflow-hidden rounded-xl border border-border bg-muted/30">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={orgChartNodeTypes}
          fitView
          minZoom={0.3}
          maxZoom={1.5}
          panOnScroll
          zoomOnPinch
          zoomOnScroll={false}
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          edgesFocusable={false}
          deleteKeyCode={null}
          forceColorMode={theme}
          onNodeMouseEnter={(_, node) => setHoveredNodeId(node.id)}
          onNodeMouseLeave={() => setHoveredNodeId(null)}
          defaultEdgeOptions={{
            type: "smoothstep",
            style: { stroke: "var(--border)", strokeWidth: 1.5 },
          }}
          aria-label={t("org.chart.tab")}
        >
          <Background color="var(--border)" gap={20} size={1} />
          <Controls showInteractive={false} aria-label={t("org.chart.zoom.fit")} />
          <FitViewOnStructureChange signature={structureKey} />
        </ReactFlow>
        {/*         <p className="pointer-events-none absolute bottom-3 left-3 max-w-[min(60%,20rem)] rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground">
          {t("org.chart.panHint")}
        </p> */}
      </div>
      </OrgChartFlowHoverContext.Provider>
    </OrgChartFlowActionsContext.Provider>
  );
}