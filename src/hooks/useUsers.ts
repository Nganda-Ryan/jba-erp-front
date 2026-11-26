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
  updateUserAction,
  updateUserStatusAction,
} from "@/actions/users.actions";
import type {
  CreateUserBodyDto,
  PatchUserBodyDto,
  PatchUserStatusBodyDto,
  UserListQueryDto,
} from "@/types/dto/users/users.dto";

const usersRootKey = ["users"] as const;

function invalidateAllUsers(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...usersRootKey] });
  void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
}

export function useUserList(query: UserListQueryDto) {
  return useQuery({
    queryKey: [...usersRootKey, "list", query] as const,
    queryFn: async () => {
      const result = await findAllUsersAction(query);
      if (result.error) {
        throw Object.assign(new Error(result.detail ?? "Liste indisponible."), {
          code: result.code,
        });
      }
      return result.data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useUser(id: string) {
  return useQuery({
    queryKey: [...usersRootKey, "detail", id] as const,
    queryFn: async () => {
      const result = await findOneUserAction(id);
      if (result.error) {
        throw Object.assign(new Error(result.detail ?? "Utilisateur introuvable."), {
          code: result.code,
        });
      }
      return result.data;
    },
    enabled: id.length > 0,
  });
}

export function useUserCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: CreateUserBodyDto) => {
      const result = await createUserAction(body);
      if (result.error) {
        throw new Error(result.detail ?? "Création impossible.");
      }
      return result.data;
    },
    onSuccess: () => invalidateAllUsers(queryClient),
  });
}

export function useUserUpdate(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: PatchUserBodyDto) => {
      const result = await updateUserAction(id, body);
      if (result.error) {
        throw new Error(result.detail ?? "Mise à jour impossible.");
      }
      return result.data;
    },
    onSuccess: () => invalidateAllUsers(queryClient),
  });
}

export function useUserStatus(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: PatchUserStatusBodyDto) => {
      const result = await updateUserStatusAction(id, body);
      if (result.error) {
        throw new Error(result.detail ?? "Changement de statut impossible.");
      }
      return result.data;
    },
    onSuccess: () => invalidateAllUsers(queryClient),
  });
}
