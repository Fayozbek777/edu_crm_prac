import { apiClient } from "../../../shared/api/client";
import { endpoints } from "../../../shared/api/endpoints";
import type {
  CreateLeadPayload,
  Lead,
  LeadListParams,
  LeadListResponse,
  UpdateLeadPayload,
} from "../types/leads.types";

export const leadsApi = {
  list: (params: LeadListParams): Promse<LeadListResponse> =>
    apiClient.get(endpoints.leads.getLeads, { params }).then((r) => r.data),

  get: (id: number): Prmise<Lead> =>
    apiClient.get(endpoints.leads.getOneLead(id)).then((r) => r.data),

  create: (data: CreateLeadPayload): Promise<Lead> =>
    apiClient.post(endpoints.leads.createLead, data).then((r) => r.data),

  update: (id: number, data: UpdateLeadPayload): Promise<Lead> =>
    apiClient
      .patch(endpoints.leads.leadsFullUpdate(id), data)
      .then((r) => r.data),

  remove: (id: number): Promise<void> =>
    apiClient.delete(endpoints.leads.deleteLead(id)).then(() => undefined),
};
