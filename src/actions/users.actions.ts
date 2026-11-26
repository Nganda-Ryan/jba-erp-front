"use server";

import { handleApi } from "@/lib/api/handle-api";
import { requireSomeRole } from "@/lib/rbac/require-role";
import { USER_WRITE_ROLES } from "@/lib/rbac/roles";
import { usersService } from "@/services/users/users.service";
import type {
  CreateUserBodyDto,
  PatchUserBodyDto,
  PatchUserStatusBodyDto,
  UserListQueryDto,
} from "@/types/dto/users/users.dto";

async function assertUserWriteRole() {
  await requireSomeRole(USER_WRITE_ROLES);
}

export async function findAllUsersAction(query?: UserListQueryDto) {
  return handleApi(() => usersService.findAll(query));
}

export async function findOneUserAction(id: string) {
  return handleApi(() => usersService.findOne(id));
}

export async function createUserAction(body: CreateUserBodyDto) {
  return handleApi(async () => {
    await assertUserWriteRole();
    return usersService.create(body);
  });
}

export async function updateUserAction(id: string, body: PatchUserBodyDto) {
  return handleApi(async () => {
    await assertUserWriteRole();
    return usersService.update(id, body);
  });
}

export async function updateUserStatusAction(
  id: string,
  body: PatchUserStatusBodyDto,
) {
  return handleApi(async () => {
    await assertUserWriteRole();
    return usersService.updateStatus(id, body);
  });
}
