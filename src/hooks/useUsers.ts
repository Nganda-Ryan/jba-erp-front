"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  createUserAction,
  findAllUsersAction,
  findOneUserAction,
  updateUserAccountAction,
  updateUserAction,
  updateUserStatusAction,
} from "@/actions/users.actions";
import type { ApiResponse } from "@/types/api-response";
import type {
  CreateUserBodyDto,
  PatchUserAccountBodyDto,
  PatchUserBodyDto,
  PatchUserStatusBodyDto,
  UserListQueryDto,
  UserListResponseDto,
  UserResponseDto,
} from "@/types/dto/users/users.dto";

const usersRootKey = ["users"] as const;
const ORG_STALE_MS = 30_000;

async function invalidateAllUsers(queryClient: QueryClient) {
  await queryClient.invalidateQueries({ queryKey: [...usersRootKey] });
  await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  await queryClient.invalidateQueries({ queryKey: ["org-tree"] });
}

function patchUserInListCaches(
  queryClient: QueryClient,
  updated: UserResponseDto,
) {
  const entries = queryClient.getQueriesData<ApiResponse<UserListResponseDto>>({
    queryKey: [...usersRootKey, "list"],
  });

  for (const [key, cached] of entries) {
    if (!cached || cached.error || !cached.data) continue;

    const queryParams = key[2] as UserListQueryDto | undefined;
    let items = cached.data.items.map((item) =>
      item.userId === updated.userId ? { ...item, ...updated } : item,
    );

    if (queryParams?.isActive === false && updated.isActive) {
      items = items.filter((item) => item.userId !== updated.userId);
    } else if (queryParams?.isActive === true && !updated.isActive) {
      items = items.filter((item) => item.userId !== updated.userId);
    }

    queryClient.setQueryData<ApiResponse<UserListResponseDto>>(key, {
      ...cached,
      data: {
        ...cached.data,
        items,
      },
    });
  }

  queryClient.setQueryData<ApiResponse<UserResponseDto>>(
    [...usersRootKey, "detail", updated.userId],
    (cached) => ({
      error: false,
      code: null,
      detail: null,
      data: cached?.data ? { ...cached.data, ...updated } : updated,
    }),
  );
}

export async function invalidateAuthSession(queryClient: QueryClient) {
  await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
}

export function useUserList(query: UserListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...usersRootKey, "list", query] as const,
    queryFn: () => findAllUsersAction(query),
    placeholderData: keepPreviousData,
    enabled,
    staleTime: ORG_STALE_MS,
  });
}

export function useUser(id: string, enabled = true) {
  return useQuery({
    queryKey: [...usersRootKey, "detail", id] as const,
    queryFn: () => findOneUserAction(id),
    enabled: enabled && id.length > 0,
    staleTime: ORG_STALE_MS,
  });
}

export function useUserCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateUserBodyDto) => createUserAction(body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateAllUsers(queryClient);
    },
  });
}

export function useUserUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchUserBodyDto) => updateUserAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateAllUsers(queryClient);
    },
  });
}

export function useUserAccountUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchUserAccountBodyDto) =>
      updateUserAccountAction(id, body),
    onSuccess: async (res) => {
      if (!res.error) await invalidateAllUsers(queryClient);
    },
  });
}

export function useUserStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchUserStatusBodyDto) =>
      updateUserStatusAction(id, body),
    onSuccess: async (res) => {
      if (res.error || !res.data) return;
      const updated = res.data;
      patchUserInListCaches(queryClient, updated);
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: [...usersRootKey],
          predicate: (query) =>
            query.queryKey[1] !== "detail" || query.queryKey[2] !== updated.userId,
        }),
        queryClient.invalidateQueries({ queryKey: ["auth", "me"] }),
        queryClient.invalidateQueries({ queryKey: ["org-tree"] }),
      ]);
    },
  });
}
