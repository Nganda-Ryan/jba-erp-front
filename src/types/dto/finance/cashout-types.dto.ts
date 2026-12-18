import type { PaginationMetaDto } from "@/types/dto/users/users.dto";

export type CashoutTypeDto = {
  id: string;
  code: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type CashoutTypeListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "name" | "code" | "createdAt";
  q?: string;
  isActive?: boolean;
};

export type CashoutTypeListResponseDto = {
  items: CashoutTypeDto[];
  meta: PaginationMetaDto;
};

export type CreateCashoutTypeBodyDto = {
  code: string;
  name: string;
  description?: string | null;
  isActive?: boolean;
};

export type PatchCashoutTypeBodyDto = {
  code?: string;
  name?: string;
  description?: string | null;
  isActive?: boolean;
};
