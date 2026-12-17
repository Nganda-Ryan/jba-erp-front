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
import type {
  CreateUserBodyDto,
  PatchUserAccountBodyDto,
  PatchUserBodyDto,
  PatchUserStatusBodyDto,
  UserListQueryDto,
} from "@/types/dto/users/users.dto";

const usersRootKey = ["users"] as const;
const ORG_STALE_MS = 30_000;

function invalidateAllUsers(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...usersRootKey] });
  void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  void queryClient.invalidateQueries({ queryKey: ["org-tree"] });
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
    onSuccess: (res) => {
      if (!res.error) invalidateAllUsers(queryClient);
    },
  });
}

export function useUserUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchUserBodyDto) => updateUserAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateAllUsers(queryClient);
    },
  });
}

export function useUserAccountUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchUserAccountBodyDto) =>
      updateUserAccountAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateAllUsers(queryClient);
    },
  });
}

export function useUserStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: PatchUserStatusBodyDto) =>
      updateUserStatusAction(id, body),
    onSuccess: (res) => {
      if (!res.error) invalidateAllUsers(queryClient);
    },
  });
}
