"use client";

import { useState } from "react";

import { useEmploymentContractList } from "@/hooks/useEmploymentContracts";
import type { EmploymentContractDto } from "@/types/dto/hr/employment-contracts.dto";

export function usePeopleContractsTab(userId: string) {
  const list = useEmploymentContractList(userId);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const contracts: EmploymentContractDto[] = list.data?.error ? [] : list.data?.data ?? [];

  const selectedStillThere = selectedId
    ? contracts.some((contract) => contract.id === selectedId)
    : false;
  const preferred =
    (selectedStillThere ? contracts.find((contract) => contract.id === selectedId) : null) ??
    contracts.find((contract) => contract.status === "ACTIVE") ??
    contracts[0] ??
    null;

  return {
    list,
    contracts,
    activeContract: preferred,
    selectedId: preferred?.id ?? null,
    selectContract: setSelectedId,
  };
}
