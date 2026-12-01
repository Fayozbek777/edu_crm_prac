import { apiClient } from "../../../shared/api/client";
import { endpoints } from "../../../shared/api/endpoints";
import type {
  PaymentListParams,
  PaymentListResponse,
  CreatePaymentPayload,
  UpdatePaymentPayload,
  Payment,
} from "../types/payments.types";

export const paymentApi = {
  list: (params: PaymentListParams): Promise<PaymentListResponse> =>
    apiClient
      .get(endpoints.payments.getEnrollments, { params })
      .then((r) => r.data),

  get: (id: number): Promise<Payment> =>
    apiClient.get(endpoints.payments.getPayment(id)).then((r) => r.data),

  create: (payload: CreatePaymentPayload): Promise<Payment> =>
    apiClient
      .post(endpoints.payments.recordPayments, payload)
      .then((r) => r.data),

  update: (id: number, payload: UpdatePaymentPayload): Promise<Payment> =>
    apiClient
      .patch(endpoints.payments.paymentsPartlyUpdate(id), payload)
      .then((r) => r.data),

  remove: (id: number): Promise<void> =>
    apiClient.delete(endpoints.payments.deletePayment(id)).then((r) => r.data),
};
