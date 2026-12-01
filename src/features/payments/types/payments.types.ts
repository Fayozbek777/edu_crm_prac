import type { Paginated } from "../../../shared/api/types";
import type {
  PaymentMethod,
  PaymentStatus,
} from "../../../shared/constants/statuses";

export interface Payment {
  id: number;
  student_name: string;
  amount: string;
  method: PaymentMethod;
  status: PaymentStatus;
  paid_at: string;
  period_month: string;
  created_at: string;
  student: number;
  group: number;
}

export interface PaymentListParams {
  page?: number;
  period_month: string;
  search?: string;
  status?: string;
  ordering?: string;
  method?: string;
  student?: number;
}

export type PaymentListResponse = Paginated<Payment>;

export interface CreatePaymentPayload {
  amount: string;
  method: PaymentMethod;
  status: PaymentStatus;
  paid_at: string;
  period_month: string;
  comment: string;
  student: number;
  group: number;
}

export type UpdatePaymentPayload = Partial<Payment>;
