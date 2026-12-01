import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  CreateLeadPayload,
  LeadListParams,
  UpdateLeadPayload,
} from "../types/leads.types";
import { leadsApi } from "../api/leads.api";

export const leadKeys = {
  all: ["leads"] as const,
  lists: () => [...leadKeys.all, "list"] as const,
  list: (params: LeadListParams) => [...leadKeys.lists(), params] as const,
  details: () => [...leadKeys.all, "detail"] as const,
  detail: (id: number) => [...leadKeys.details(), id] as const,
};

export function useLeadsList(params: LeadListParams) {
  return useQuery({
    queryKey: leadKeys.list(params),
    queryFn: () => leadsApi.list(params),
    placeholderData: (prev) => prev,
  });
}

export function useLead(id: number | undefined) {
  return useQuery({
    queryKey: leadKeys.detail(id ?? 0),
    queryFn: () => leadsApi.get(id!),
    enabled: id !== undefined,
  });
}

export function useCreateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: CreateLeadPayload) => leadsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leadKeys.lists() });
    },
  });
}

export function useUpdateLead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateLeadPayload }) =>
      leadsApi.update(id, data),
    onSuccess: (updated: Student) => {
      qc.setQueryData(leadKeys.detail(updated.id), updated);
      qc.invalidateQueries({ queryKey: leadKeys.lists() });
    },
  });
}

export function useRemoveLead() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => leadsApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: leadKeys.lists() });
    },
  });
}
