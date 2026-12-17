"use client";

import { createContext, useContext } from "react";

export type OrgChartFlowActions = {
  onToggleDepartment: (id: string) => void;
  onTogglePole: (id: string) => void;
  onOpenDepartment: (id: string) => void;
  onOpenPole: (id: string) => void;
  onSelectMember: (userId: string) => void;
};

export const OrgChartFlowActionsContext = createContext<OrgChartFlowActions | null>(
  null,
);

export const OrgChartFlowHoverContext = createContext<Set<string> | null>(null);

export function useOrgChartFlowActions(): OrgChartFlowActions {
  const actions = useContext(OrgChartFlowActionsContext);
  if (!actions) {
    throw new Error("OrgChartFlowActions manquant");
  }
  return actions;
}

export function useOrgChartFlowHoverPathIds(): Set<string> | null {
  return useContext(OrgChartFlowHoverContext);
}
