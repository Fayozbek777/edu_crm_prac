import { apiClient } from "../../../shared/api/client";
import { endpoints } from "../../../shared/api/endpoints";
import type {
  Attedance,
  AttedanceListParams,
  CreateAttedancePayload,
  UpdateAttedancePayload,
} from "../types/attendance.types";

export const attedanceApi = {
  list: (params: AttedanceListParams): Promise<AttendanceListResponse> =>
    apiClient
      .get(endpoints.attendance.getAttendances, { params })
      .then((r) => r.data),

  get: (id: number): Promise<Attedance> =>
    apiClient.get(endpoints.attendance.getAttendance(id)).then((r) => r.data),

  create: (data: CreateAttedancePayload): Promise<Attedance> =>
    apiClient.post(endpoints.attendance.addAttedance, data).then((r) => r.data),

  update: (id: number, data: UpdateAttedancePayload): Promise<Attedance> =>
    apiClient
      .patch(endpoints.attendance.AttendancesFullUpdate(id), data)
      .then((r) => r.data),

  remove: (id: number): Promise<void> =>
    apiClient
      .delete(endpoints.attendance.deleteAttendance(id))
      .then(() => undefined),
};
