import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { paymentApi } from "../api/payments.api";
import type {
  PaymentListParams,
  CreatePaymentPayload,
  UpdatePaymentPayload,
} from "../types/payments.types";

export const paymentKeys = {
  all: ["payments"] as const,
  lists: () => [...paymentKeys.all, "list"] as const,
  list: (params: PaymentListParams) =>
    [...paymentKeys.lists(), params] as const,
  details: () => [...paymentKeys.all, "detail"] as const,
  detail: (id: number) => [...paymentKeys.details(), id] as const,
};

export const usePaymentsQuery = (params: PaymentListParams) =>
  useQuery({
    queryKey: paymentKeys.list(params),
    queryFn: () => paymentApi.list(params),
  });

export const usePaymentQuery = (id: number) =>
  useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => paymentApi.get(id),
    enabled: !!id,
  });

export const useCreatePaymentMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreatePaymentPayload) => paymentApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.lists() });
    },
  });
};

export const useUpdatePaymentMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: number;
      payload: UpdatePaymentPayload;
    }) => paymentApi.update(id, payload),
    onSuccess: (_data, { id }) => {
      qc.invalidateQueries({ queryKey: paymentKeys.lists() });
      qc.invalidateQueries({ queryKey: paymentKeys.detail(id) });
    },
  });
};

export const useDeletePaymentMutation = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => paymentApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: paymentKeys.lists() });
    },
  });
};
