/** Contrats alignés sur `GET/POST/PATCH/DELETE /api/v1/departments`. */

export type DepartmentDto = {
  id: string;
  code: string;
  name: string;
  headUserId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type CreateDepartmentBodyDto = {
  code: string;
  name: string;
  headUserId?: string | null;
};

export type PatchDepartmentBodyDto = {
  name?: string;
  headUserId?: string | null;
};

export type {
  CompetencyPoleDto,
  CompetencyPoleListQueryDto,
  CreateCompetencyPoleBodyDto,
  PatchCompetencyPoleBodyDto,
} from "@/types/dto/organization/competency-poles.dto";
