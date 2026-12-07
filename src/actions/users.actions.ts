"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { USER_ACCOUNT_ADMIN_ROLES, USER_WRITE_ROLES } from "@/lib/rbac/roles";
import {
  getUser,
  getUsers,
  getUsersMe,
  patchUser,
  patchUserOnboarding,
  patchUserStatus,
  postUser,
} from "@/services/users/users.service";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateUserBodyDto,
  MeResponseDto,
  OrgMemberProfileDto,
  PatchUserAccountBodyDto,
  PatchUserBodyDto,
  PatchUserStatusBodyDto,
  UserListQueryDto,
  UserListResponseDto,
  UserResponseDto,
} from "@/types/dto/users/users.dto";

async function assertUserWriteRole() {
  await requireSomeRole(USER_WRITE_ROLES);
}

async function assertUserAccountAdminRole() {
  await requireSomeRole(USER_ACCOUNT_ADMIN_ROLES);
}

export async function findAllUsersAction(
  query?: UserListQueryDto,
): Promise<ApiResponse<UserListResponseDto>> {
  return handleApi(() => getUsers(query));
}

export async function findOneUserAction(
  id: string,
): Promise<ApiResponse<UserResponseDto>> {
  return handleApi(() => getUser(id));
}

export async function findMeAction(): Promise<ApiResponse<MeResponseDto>> {
  return handleApi(() => getUsersMe());
}

export async function createUserAction(
  body: CreateUserBodyDto,
): Promise<ApiResponse<UserResponseDto>> {
  return handleApi(async () => {
    await assertUserAccountAdminRole();
    return postUser(body);
  });
}

export async function updateUserAction(
  id: string,
  body: PatchUserBodyDto,
): Promise<ApiResponse<UserResponseDto>> {
  return handleApi(async () => {
    await assertUserWriteRole();
    return patchUser(id, body);
  });
}

export async function updateUserAccountAction(
  id: string,
  body: PatchUserAccountBodyDto,
): Promise<ApiResponse<UserResponseDto>> {
  return handleApi(async () => {
    await assertUserAccountAdminRole();
    return patchUser(id, body);
  });
}

export async function updateUserStatusAction(
  id: string,
  body: PatchUserStatusBodyDto,
): Promise<ApiResponse<UserResponseDto>> {
  return handleApi(async () => {
    await assertUserAccountAdminRole();
    return patchUserStatus(id, body);
  });
}

export async function completeMyOnboardingAction(): Promise<
  ApiResponse<OrgMemberProfileDto>
> {
  return handleApi(async () => {
    const me = await getUsersMe();
    return patchUserOnboarding(me.userId);
  });
}

export async function completeUserOnboardingAction(
  userId: string,
): Promise<ApiResponse<OrgMemberProfileDto>> {
  return handleApi(() => patchUserOnboarding(userId));
}
