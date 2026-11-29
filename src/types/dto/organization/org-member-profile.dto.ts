/** Aligné sur `orgMemberProfileSchema` / `updateOrgMemberProfileSchema` (core-api). */

export type OrgMemberProfileDto = {
  userId: string;
  poleId: string | null;
  leadUserId: string | null;
  pmUserId: string | null;
  scheduleProfileId: string;
  remoteSuspendedUntil: string | null;
  onboardingCompletedAt: string | null;
};

export type UpdateOrgMemberProfileBodyDto = {
  poleId: string | null;
  leadUserId: string | null;
  pmUserId: string | null;
  scheduleProfileId: string;
  remoteSuspendedUntil: string | null;
  onboardingCompletedAt: string | null;
};