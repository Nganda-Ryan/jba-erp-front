import type { UserResponseDto } from "@/types/dto/users/users.dto";

export type OrgUserListIndex = {
  memberCountByPoleId: Map<string, number>;
  userChipByUserId: Map<string, { fullName: string }>;
};

/** Single pass over a user list page for pole member counts and lead display names. */
export function indexOrgUserList(items: UserResponseDto[]): OrgUserListIndex {
  const memberCountByPoleId = new Map<string, number>();
  const userChipByUserId = new Map<string, { fullName: string }>();

  for (const user of items) {
    userChipByUserId.set(user.userId, { fullName: user.fullName });
    const poleId = user.org.poleId;
    if (!poleId) continue;
    memberCountByPoleId.set(poleId, (memberCountByPoleId.get(poleId) ?? 0) + 1);
  }

  return { memberCountByPoleId, userChipByUserId };
}