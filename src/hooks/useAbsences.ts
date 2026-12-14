"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";

import {
  cancelAbsenceAction,
  createAbsenceAction,
  findAllAbsencesAction,
  findOneAbsenceAction,
  uploadAbsenceJustificationAction,
} from "@/actions/absences.actions";
import { invalidateRequests } from "@/hooks/useRequests";
import type {
  AbsenceListQueryDto,
  CreateAbsenceBodyDto,
} from "@/types/dto/absence/absences.dto";

const absencesRootKey = ["absences"] as const;

function invalidateAbsences(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: [...absencesRootKey] });
  invalidateRequests(queryClient);
}

export function useAbsenceList(query: AbsenceListQueryDto, enabled = true) {
  return useQuery({
    queryKey: [...absencesRootKey, "list", query] as const,
    queryFn: () => findAllAbsencesAction(query),
    enabled,
    placeholderData: keepPreviousData,
  });
}

export function useAbsence(id: string | null, enabled = true) {
  const absenceId = id ?? "";
  return useQuery({
    queryKey: [...absencesRootKey, "detail", absenceId] as const,
    queryFn: () => findOneAbsenceAction(absenceId),
    enabled: enabled && absenceId.length > 0,
  });
}

export function useAbsenceCreate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateAbsenceBodyDto) => createAbsenceAction(body),
    onSuccess: (res) => {
      if (!res.error) invalidateAbsences(queryClient);
    },
  });
}

export function useAbsenceCancel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => cancelAbsenceAction(id),
    onSuccess: (res) => {
      if (!res.error) invalidateAbsences(queryClient);
    },
  });
}

export function useAbsenceJustificationUpload(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      uploadAbsenceJustificationAction(id, formData),
    onSuccess: (res) => {
      if (!res.error) invalidateAbsences(queryClient);
    },
  });
}
