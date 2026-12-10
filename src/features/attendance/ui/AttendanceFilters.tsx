import type { AttedanceListParams } from "../types/attendance.types";
import { ATTENDANCE_STATUS } from "../../../shared/constants/statuses";

const STATUS_OPTIONS = Object.entries(ATTENDANCE_STATUS).map(
  ([value, label]) => ({ value, label }),
);

type Props = {
  params: AttedanceListParams;
  onChange: (params: AttedanceListParams) => void;
};

export function AttendanceFilters({ params, onChange }: Props) {
  const update = (patch: Partial<AttedanceListParams>) =>
    onChange({ ...params, ...patch, page: 1 });

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <input
        type="text"
        placeholder="Поиск…"
        value={params.search ?? ""}
        onChange={(e) => update({ search: e.target.value || undefined })}
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[var(--color-primary)]"
      />

      <select
        value={params.status ?? ""}
        onChange={(e) =>
          update({
            status: (e.target.value || undefined) as
              | AttedanceListParams["status"]
              | undefined,
          })
        }
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[var(--color-primary)]"
      >
        <option value="">Все статусы</option>
        {STATUS_OPTIONS.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>

      <input
        type="date"
        value={params.date ?? ""}
        onChange={(e) => update({ date: e.target.value || undefined })}
        className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 outline-none focus:border-[var(--color-primary)]"
      />
    </div>
  );
}
