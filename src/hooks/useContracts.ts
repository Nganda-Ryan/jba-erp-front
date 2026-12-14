"use client";

import { useQuery } from "@tanstack/react-query";

import { findContractsAction } from "@/actions/contracts.actions";
import type { ContractListQueryDto } from "@/types/dto/contracts/contracts.dto";

const contractsRootKey = ["contracts"] as const;
const STALE_MS = 30_000;

export function useContractList(query: ContractListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...contractsRootKey, "list", query] as const,
    queryFn: () => findContractsAction(query),
    enabled,
    staleTime: STALE_MS,
  });
}