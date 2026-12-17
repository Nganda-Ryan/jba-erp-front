import type { PaginationMetaDto } from "@/types/dto/users/users.dto";
import type { ProjectGateTypeDto } from "@/types/dto/projects/project-gates.dto";
import type { ProjectTypeDto } from "@/types/dto/projects/projects.dto";

export type ProjectGateTemplateGateDto = {
  gateType: ProjectGateTypeDto;
  requiredDocuments: string[];
};

export type ProjectGateTemplateDto = {
  id: string;
  name: string;
  projectType: ProjectTypeDto;
  gates: ProjectGateTemplateGateDto[];
  createdAt: string;
  updatedAt: string;
};

export type ProjectGateTemplateListQueryDto = {
  page?: number;
  limit?: number;
  order?: "ASC" | "DESC";
  orderBy?: "name" | "createdAt";
  projectType?: ProjectTypeDto;
};

export type ProjectGateTemplateListResponseDto = {
  items: ProjectGateTemplateDto[];
  meta: PaginationMetaDto;
};

export type CreateProjectGateTemplateBodyDto = {
  name: string;
  projectType: ProjectTypeDto;
  gates: ProjectGateTemplateGateDto[];
};

export type PatchProjectGateTemplateBodyDto = {
  name?: string;
  projectType?: ProjectTypeDto;
  gates?: ProjectGateTemplateGateDto[];
};
