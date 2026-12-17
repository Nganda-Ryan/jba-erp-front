import type { PaginationMetaDto } from "@/types/dto/users/users.dto";
import type { ProjectGateTypeDto } from "@/types/dto/projects/project-gates.dto";
import type { ProjectPhaseDto, ProjectTypeDto } from "@/types/dto/projects/projects.dto";

export type ProjectGateTemplatePhaseGateDto = {
  id: string;
  name: string;
  systemCode: ProjectGateTypeDto | null;
};

export type ProjectGateTemplatePhaseDto = {
  phase: ProjectPhaseDto;
  gates: ProjectGateTemplatePhaseGateDto[];
};

export type ProjectGateTemplateDto = {
  id: string;
  name: string;
  projectType: ProjectTypeDto;
  phases: ProjectGateTemplatePhaseDto[];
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
  phases: Array<{ phase: ProjectPhaseDto; gateIds: string[] }>;
};

export type PatchProjectGateTemplateBodyDto = {
  name?: string;
  projectType?: ProjectTypeDto;
  phases?: Array<{ phase: ProjectPhaseDto; gateIds: string[] }>;
};
