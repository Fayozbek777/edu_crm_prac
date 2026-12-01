import type { Paginated } from "../../../shared/api/types";
import type {
  LeadSource,
  LeadStatus,
} from "../../../shared/constants/statuses";

export interface Lead {
  id: number;
  full_name: string;
  phone: string;
  email: string;
  source: LeadSource;
  status: LeadStatus;
  comment: string;
  next_contact_date: string | null;
  created_at: string;
  updated_at: string;
  course: number | null;
  assigned_to: number | null;
}

export interface LeadListParams {
  page?: number;
  search?: string;
  source?: LeadSource;
  status?: LeadStatus;
  ordering?: string;
  course?: number;
  assigned_to?: number;
}

export type LeadListResponse = Paginated<Lead>;

export interface CreateLeadPayload {
  full_name: string;
  phone: string;
  email?: string;
  source: LeadSource;
  status?: LeadStatus;
  comment?: string;
  next_contact_date?: string | null;
  course?: number | null;
  assigned_to?: number | null;
}

export type UpdateLeadPayload = Partial<CreateLeadPayload>;
