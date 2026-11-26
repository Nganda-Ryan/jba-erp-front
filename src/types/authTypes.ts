export type SessionUser = {
  userId: string;
  email: string;
  fullName: string;
  timezone: string | null;
  isActive: boolean;
  roles: string[];
  org: {
    poleId: string | null;
    leadUserId: string | null;
    pmUserId: string | null;
    scheduleProfileId: string | null;
    remoteSuspendedUntil: string | null;
  };
};

export type SessionClaims = {
  email: string;
  user: SessionUser;
  roles: string[];
  expiresAt: Date;
};

export type SessionPayload = SessionClaims;
