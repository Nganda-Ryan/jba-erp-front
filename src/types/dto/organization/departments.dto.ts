/** Contrats alignés sur `GET/POST/PATCH/DELETE /api/v1/departments`. */

export type DepartmentDto = {
  id: string;
  code: string;
  name: string;
  headUserId: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Résumé du chef de direction (`id` = compte derrière `headUserId`). */
export type DepartmentHeadDto = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  isActive: boolean;
};

/** Pôles listés sur la fiche direction (même forme que `CompetencyPoleDto`). */
export type DepartmentDetailPoleDto = {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  leadUserId: string | null;
  leadName: string | null;
  memberCount: number;
};

/** Réponse de `GET /api/v1/departments/{id}` : direction + chef et pôles. */
export type DepartmentDetailDto = DepartmentDto & {
  head: DepartmentHeadDto | null;
  poles: DepartmentDetailPoleDto[];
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
