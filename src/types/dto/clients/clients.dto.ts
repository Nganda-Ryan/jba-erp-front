import type { PaginationMetaDto } from "@/types/dto/users/users.dto";
import type {
  ProjectHealthStatusDto,
  ProjectListResponseDto,
  ProjectTypeDto,
} from "@/types/dto/projects/projects.dto";

export type ClientSummaryDto = {
  id: string;
  name: string;
};

export type ClientDto = {
  id: string;
  name: string;
  ownerId: string;
  ownerName: string | null;
  healthScore: number | null;
  createdAt: string;
  updatedAt: string;
};

export type ClientListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "name" | "createdAt";
  ownerId?: string;
  q?: string;
};

export type ClientListResponseDto = {
  items: ClientDto[];
  meta: PaginationMetaDto;
};

export type CreateClientBodyDto = {
  name: string;
  ownerId?: string;
};

export type PatchClientBodyDto = {
  name?: string;
  ownerId?: string;
};

export type ClientProjectsListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "createdAt" | "name";
  type?: ProjectTypeDto;
  healthStatus?: ProjectHealthStatusDto;
};

export type ClientProjectsListResponseDto = ProjectListResponseDto;