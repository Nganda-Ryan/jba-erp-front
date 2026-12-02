import "server-only";

import { apiPrivate } from "@/lib/api/client";
import type {
  CreateUserBodyDto,
  MeResponseDto,
  OrgMemberProfileDto,
  PatchUserBodyDto,
  PatchUserStatusBodyDto,
  TelegramLinkStatusDto,
  TelegramLinkTokenDto,
  UserListQueryDto,
  UserListResponseDto,
  UserResponseDto,
} from "@/types/dto/users/users.dto";

export async function getUsers(
  query?: UserListQueryDto,
): Promise<UserListResponseDto> {
  const { data } = await apiPrivate.get<UserListResponseDto>("api/v1/users", {
    params: {
      page: query?.page,
      limit: query?.limit,
      order: query?.order,
      orderBy: query?.orderBy,
      poleId: query?.poleId,
      q: query?.q,
      isActive:
        query?.isActive === undefined
          ? undefined
          : query.isActive
            ? "true"
            : "false",
    },
  });
  return data;
}

export async function getUser(id: string): Promise<UserResponseDto> {
  const { data } = await apiPrivate.get<UserResponseDto>(`api/v1/users/${id}`);
  return data;
}

export async function getUsersMe(): Promise<MeResponseDto> {
  const { data } = await apiPrivate.get<MeResponseDto>("api/v1/users/me");
  return data;
}

export async function postUser(body: CreateUserBodyDto): Promise<UserResponseDto> {
  const { data } = await apiPrivate.post<UserResponseDto>("api/v1/users", body);
  return data;
}

export async function patchUser(
  id: string,
  body: PatchUserBodyDto,
): Promise<UserResponseDto> {
  const { data } = await apiPrivate.patch<UserResponseDto>(
    `api/v1/users/${id}`,
    body,
  );
  return data;
}

export async function patchUserStatus(
  id: string,
  body: PatchUserStatusBodyDto,
): Promise<UserResponseDto> {
  const { data } = await apiPrivate.patch<UserResponseDto>(
    `api/v1/users/${id}/status`,
    body,
  );
  return data;
}

export async function postTelegramLinkToken(): Promise<TelegramLinkTokenDto> {
  const { data } = await apiPrivate.post<TelegramLinkTokenDto>(
    "api/v1/users/me/telegram/link-token",
  );
  return data;
}

export async function deleteTelegramLink(): Promise<TelegramLinkStatusDto> {
  const { data } = await apiPrivate.delete<TelegramLinkStatusDto>(
    "api/v1/users/me/telegram",
  );
  return data;
}

export async function patchUserOnboarding(
  id: string,
): Promise<OrgMemberProfileDto> {
  const { data } = await apiPrivate.patch<OrgMemberProfileDto>(
    `api/v1/users/${id}/onboarding`,
  );
  return data;
}

export const usersService = {
  findAll: getUsers,
  findOne: getUser,
  findMe: getUsersMe,
  create: postUser,
  update: patchUser,
  updateStatus: patchUserStatus,
  createTelegramLinkToken: postTelegramLinkToken,
  unlinkTelegram: deleteTelegramLink,
  completeOnboarding: patchUserOnboarding,
};
