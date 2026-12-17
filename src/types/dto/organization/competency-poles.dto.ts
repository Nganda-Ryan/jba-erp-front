/** Contrats alignés sur `GET/POST/PATCH/DELETE /api/v1/competency-poles`. */

export type CompetencyPoleDto = {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  leadUserId: string | null;
  leadName?: string | null;
  memberCount?: number;
};

/** `GET /api/v1/users/me/competency-pole` et variante `{id}`. */
export type MyCompetencyPoleContextDto = {
  pole: CompetencyPoleDto | null;
  canManageAttachments: boolean;
};

/** Département rattaché au pôle, aligné sur le schéma partagé `departmentSchema`. */
export type CompetencyPoleDepartmentDto = {
  id: string;
  code: string;
  name: string;
  headUserId: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Résumé du lead du pôle (`id` = compte derrière `leadUserId`). */
export type CompetencyPoleLeadDto = {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  isActive: boolean;
};

/** Membre du pôle : compte joint au profil membre d’organisation. */
export type CompetencyPoleMemberDto = {
  userId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  email: string;
  isActive: boolean;
  leadUserId: string | null;
  scheduleProfileId: string;
};

/** Réponse de `GET /api/v1/competency-poles/{id}` : pôle + département, lead et membres. */
export type CompetencyPoleDetailDto = CompetencyPoleDto & {
  lead: CompetencyPoleLeadDto | null;
  department: CompetencyPoleDepartmentDto | null;
  members: CompetencyPoleMemberDto[];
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