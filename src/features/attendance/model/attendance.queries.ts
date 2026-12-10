import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { attedanceApi } from "../api/attendance.api";
import type {
  Attedance,
  AttedanceListParams,
  CreateAttedancePayload,
} from "../types/attendance.types";

export const attedanceKeys = {
  all: ["attedance"] as const,
  lists: () => [...attedanceKeys.all, "list"] as const,
  list: (params: AttedanceListParams) => [...attedanceKeys.lists(), params],
  details: () => [...attedanceKeys.all, "attedance"] as const,
  detail: (id: number) => [...attedanceKeys.details(), id] as const,
};

export function useAttedanceList(params: AttedanceListParams) {
  return useQuery({
    queryKey: attedanceKeys.list(params),
    queryFn: () => attedanceApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useOneAttedance(id: number | undefined) {
  return useQuery({
    queryKey: attedanceKeys.detail(id ?? 0),
    queryFn: () => attedanceApi.get(id!),
    enabled: id !== undefined,
  });
}

export function useCreateAttedance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateAttedancePayload) => attedanceApi.create(data),
    onSuccess: (created: Attedance) => {
      qc.setQueryData(attedanceKeys.detail(created.id), created);
      qc.invalidateQueries({ queryKey: attedanceKeys.lists() });
    },
  });
}

export function useUpdateAttedance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Attedance> }) =>
      attedanceApi.update(id, data),
    onSuccess: (updated: Attedance) => {
      qc.setQueryData(attedanceKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: attedanceKeys.lists() });
    },
  });
}

export function useRemoveAttedance() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => attedanceApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: attedanceKeys.lists() });
    },
  });
}
