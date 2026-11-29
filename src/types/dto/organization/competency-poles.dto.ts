/** Contrats alignés sur `GET/POST/PATCH/DELETE /api/v1/competency-poles`. */

export type CompetencyPoleDto = {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  leadUserId: string | null;
};

export type CompetencyPoleListQueryDto = {
  departmentId?: string;
};

export type CreateCompetencyPoleBodyDto = {
  code: string;
  name: string;
  departmentId: string;
  leadUserId?: string | null;
};

export type PatchCompetencyPoleBodyDto = {
  code?: string;
  name?: string;
  departmentId?: string;
  leadUserId?: string | null;
};