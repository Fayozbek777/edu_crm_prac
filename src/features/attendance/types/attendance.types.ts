import type { Paginated } from "../../../shared/api/types";
import type { AttendanceStatus } from "../../../shared/constants/statuses";

export interface Attedance {
  id: number;
  student_name: string;
  group_name: string;
  data: string;
  status: AttendanceStatus;
  comment: string;
  student: number;
  group: number;
}

export interface AttedanceListParams {
  page?: number;
  search?: string;
  status?: AttendanceStatus;
  ordering?: string;
  group?: number;
  date?: string;
}

export type AttedanceListResponse = Paginated<Attedance>;

export interface CreateAttedancePayload {
  data: string;
  status: AttendanceStatus;
  comment: string;
  student: number;
  group: number;
}

export type UpdateAttedancePayload = Partial<Attedance>;
