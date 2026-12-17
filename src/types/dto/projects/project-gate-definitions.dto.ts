import type { PaginationMetaDto } from "@/types/dto/users/users.dto";
import type { ProjectGateTypeDto } from "@/types/dto/projects/project-gates.dto";

export type ProjectGateDefinitionDto = {
  id: string;
  name: string;
  description: string | null;
  systemCode: ProjectGateTypeDto | null;
  createdAt: string;
  updatedAt: string;
};

export type ProjectGateDefinitionListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "name" | "createdAt";
};

export type ProjectGateDefinitionListResponseDto = {
  items: ProjectGateDefinitionDto[];
  meta: PaginationMetaDto;
};

export type CreateProjectGateDefinitionBodyDto = {
  name: string;
  description?: string;
};

export type PatchProjectGateDefinitionBodyDto = {
  name?: string;
  description?: string | null;
};
