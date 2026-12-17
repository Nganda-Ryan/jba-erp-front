import type { RoleAssignmentSummaryDto } from "@/types/dto/users/users.dto";

export type SessionUser = {
  userId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  gender?: "F" | "M" | null;
  timezone: string | null;
  isActive: boolean;
  isProjectManager: boolean;
  isPoleLead: boolean;
  roles: string[];
  roleAssignments: RoleAssignmentSummaryDto[];
  org: {
    poleId: string | null;
    poleName: string | null;
    scheduleProfileId: string | null;
    remoteSuspendedUntil: string | null;
    onboardingCompletedAt?: string | null;
  };
  telegramLinkedAt?: string | null;
  telegramUsername?: string | null;
};

export type SessionClaims = {
  email: string;
  user: SessionUser;
  roles: string[];
  roleAssignments: RoleAssignmentSummaryDto[];
  expiresAt: Date;
};

export type SessionPayload = SessionClaims;
