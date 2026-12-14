export type PunchChallengeDto = {
  challengeId: string;
  code: string;
  qrToken: string;
  expiresAt: string;
};

export type PunchChallengeStatusDto = {
  challengeId: string | null;
  expiresAt: string | null;
  consumedAt: string | null;
};
