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
