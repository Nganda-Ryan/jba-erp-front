import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export const CLIENT_CONTRACT_TYPES = ["FORFAIT", "REGIE", "SAAS"] as const;

export type ClientContractTypeDto = (typeof CLIENT_CONTRACT_TYPES)[number];

export type ContractDto = {
  id: string;
  clientId: string;
  parentContractId: string | null;
  type: ClientContractTypeDto;
  isSigned: boolean;
  signedAt: string | null;
  endDate: string | null;
  hasDocument: boolean;
  renewalStatus: string;
  daysRemaining: number | null;
  createdAt: string;
  updatedAt: string;
};

export type ContractListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "createdAt" | "endDate";
  clientId?: string;
  type?: ClientContractTypeDto;
  signed?: boolean;
};

export type ContractListResponseDto = {
  items: ContractDto[];
  meta: PaginationMetaDto;
};