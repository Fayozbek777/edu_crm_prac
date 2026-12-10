import { useState } from "react";
import type { Attedance, AttendanceStatus } from "../types/attendance.types";
import { ATTENDANCE_STATUS } from "../../../shared/constants/statuses";
import {
  useCreateAttedance,
  useUpdateAttedance,
} from "../model/attendance.queries";

const STATUS_OPTIONS = Object.entries(ATTENDANCE_STATUS).map(
  ([value, label]) => ({ value: value as AttendanceStatus, label }),
);

type Props = {
  attendance?: Attedance;
  onClose: () => void;
};

export function AttendanceForm({ attendance, onClose }: Props) {
  const isEdit = Boolean(attendance);
  const createMutation = useCreateAttedance();
  const updateMutation = useUpdateAttedance();

  const [form, setForm] = useState({
    data: attendance?.data ?? "",
    status: (attendance?.status ?? STATUS_OPTIONS[0].value) as AttendanceStatus,
    comment: attendance?.comment ?? "",
    student: attendance?.student ?? 0,
    group: attendance?.group ?? 0,
  });

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isEdit && attendance) {
      updateMutation.mutate(
        { id: attendance.id, data: form },
        { onSuccess: onClose },
      );
    } else {
      createMutation.mutate(form, { onSuccess: onClose });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-white p-6"
      >
        <h2 className="text-lg font-semibold text-gray-900">
          {isEdit ? "Редактировать посещаемость" : "Новая посещаемость"}
        </h2>

        <div className="mt-4 flex flex-col gap-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Дата
            </label>
            <input
              type="date"
              required
              value={form.data}
              onChange={(e) => setForm((f) => ({ ...f, data: e.target.value }))}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Статус
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  status: e.target.value as AttendanceStatus,
                }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Студент (ID)
            </label>
            <input
              type="number"
              required
              value={form.student}
              onChange={(e) =>
                setForm((f) => ({ ...f, student: Number(e.target.value) }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Группа (ID)
            </label>
            <input
              type="number"
              required
              value={form.group}
              onChange={(e) =>
                setForm((f) => ({ ...f, group: Number(e.target.value) }))
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-gray-700">
              Комментарий
            </label>
            <textarea
              value={form.comment}
              onChange={(e) =>
                setForm((f) => ({ ...f, comment: e.target.value }))
              }
              rows={3}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-[var(--color-primary)]"
            />
          </div>
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          >
            {isPending ? "Сохранение…" : "Сохранить"}
          </button>
        </div>
      </form>
    </div>
  );
}
