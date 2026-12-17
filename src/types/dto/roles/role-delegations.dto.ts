export type RoleDelegationDto = {
  id: string;
  fromUserId: string;
  toUserId: string;
  fromUserFullName?: string | null;
  toUserFullName?: string | null;
  roleAssignmentId: string;
  startAt: string;
  endAt: string;
  reason: string | null;
  isActive: boolean;
  createdByUserId: string | null;
  createdAt: string;
};

export type RoleDelegationListQueryDto = {
  fromUserId?: string;
  toUserId?: string;
  active?: boolean;
};

export type CreateRoleDelegationBodyDto = {
  fromUserId: string;
  toUserId: string;
  roleAssignmentId?: string;
  startAt: string;
  endAt: string;
  reason: string;
};
