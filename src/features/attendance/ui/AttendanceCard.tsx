import type { Attedance } from "../types/attendance.types";

type Props = {
  attendance: Attedance;
  onEdit: (a: Attedance) => void;
};

export function AttendanceCard({ attendance, onEdit }: Props) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-gray-900">
            {attendance.student_name}
          </p>
          <p className="mt-0.5 text-xs text-gray-500">
            {attendance.group_name}
          </p>
        </div>
        <button
          onClick={() => onEdit(attendance)}
          className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Изменить
        </button>
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
        <div>
          <dt className="text-gray-500">Дата</dt>
          <dd className="mt-0.5 text-gray-900">{attendance.data}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Статус</dt>
          <dd className="mt-0.5 text-gray-900">{attendance.status}</dd>
        </div>
      </dl>

      {attendance.comment && (
        <p className="mt-2 text-xs text-gray-500">{attendance.comment}</p>
      )}
    </div>
  );
}
