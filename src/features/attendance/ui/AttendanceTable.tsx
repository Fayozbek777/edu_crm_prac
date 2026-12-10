import type { Attedance } from "../types/attendance.types";

type Props = {
  items: Attedance[];
  count: number;
  page: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  onEdit: (a: Attedance) => void;
};

const PAGE_SIZE = 10;

export function AttendanceTable({
  items,
  count,
  page,
  isFetching,
  onPageChange,
  onEdit,
}: Props) {
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-gray-50 text-xs text-gray-500">
          <tr>
            <th className="px-4 py-3 font-medium">Студент</th>
            <th className="px-4 py-3 font-medium">Группа</th>
            <th className="px-4 py-3 font-medium">Дата</th>
            <th className="px-4 py-3 font-medium">Статус</th>
            <th className="px-4 py-3 font-medium">Комментарий</th>
            <th className="px-4 py-3 font-medium"></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {items.map((a) => (
            <tr key={a.id} className="hover:bg-gray-50">
              <td className="px-4 py-3 text-gray-900">{a.student_name}</td>
              <td className="px-4 py-3 text-gray-700">{a.group_name}</td>
              <td className="px-4 py-3 text-gray-700">{a.data}</td>
              <td className="px-4 py-3 text-gray-700">{a.status}</td>
              <td className="px-4 py-3 text-gray-500">{a.comment}</td>
              <td className="px-4 py-3 text-right">
                <button
                  onClick={() => onEdit(a)}
                  className="rounded-lg border border-gray-200 px-2 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Изменить
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex items-center justify-between border-t border-gray-100 px-4 py-3 text-sm text-gray-600">
        <span>
          Всего: {count}
          {isFetching && " · обновление…"}
        </span>
        <div className="flex items-center gap-2">
          <button
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Назад
          </button>
          <span className="text-xs text-gray-500">
            {page} / {totalPages}
          </span>
          <button
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="rounded-lg border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Вперёд
          </button>
        </div>
      </div>
    </div>
  );
}
