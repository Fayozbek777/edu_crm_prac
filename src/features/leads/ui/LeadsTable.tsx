// src/features/leads/ui/LeadsTable.tsx
import type { Lead } from "../types/leads.types";
import type { LeadStatus } from "../../../shared/constants/statuses";
import { LEAD_SOURCE, LEAD_STATUS } from "../../../shared/constants/statuses";
import { formatPhone } from "../../../shared/lib/formatPhone";
import { formatEmail } from "../../../shared/lib/formatEmail";
import { useRemoveLead } from "../model/leads.queries";

const PAGE_SIZE = 10;

interface Props {
  items: Lead[];
  count: number;
  page: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  onEdit: (l: Lead) => void;
}

function StatusBadge({ status }: { status: LeadStatus }) {
  const color: Record<string, string> = {
    NEW: "bg-blue-50 text-blue-700 ring-blue-200",
    IN_PROGRESS: "bg-amber-50 text-amber-700 ring-amber-200",
    CONVERTED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    REJECTED: "bg-gray-100 text-gray-600 ring-gray-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
        color[status] ?? "bg-gray-100 text-gray-600 ring-gray-200"
      }`}
    >
      {LEAD_STATUS[status] ?? status ?? "—"}
    </span>
  );
}

export function LeadsTable({
  items,
  count,
  page,
  isFetching,
  onPageChange,
  onEdit,
}: Props) {
  const remove = useRemoveLead();
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
        <p className="text-sm font-medium text-gray-900">Лидов не найдено</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                ID
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                ФИО
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Телефон
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Email
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Источник
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Статус
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                След. контакт
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Создан
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((l) => (
              <tr key={l.id} className="transition hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{l.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {l.full_name || "—"}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {formatPhone(l.phone)}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {formatEmail(l.email)}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {LEAD_SOURCE[l.source] ?? l.source ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={l.status} />
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {l.next_contact_date
                    ? new Date(l.next_contact_date).toLocaleDateString("ru-RU")
                    : "—"}
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(l.created_at).toLocaleDateString("ru-RU")}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => onEdit(l)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
                  >
                    Изменить
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Удалить лид?")) remove.mutate(l.id);
                    }}
                    disabled={remove.isPending}
                    className="ml-2 rounded-md px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Удалить
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
        <span className="text-xs text-gray-500">
          Стр. {page} из {totalPages} · всего {count}
          {isFetching && <span className="ml-2">обновление…</span>}
        </span>
        <div className="flex gap-2">
          <button
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-40"
          >
            Назад
          </button>
          <button
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="rounded-md border border-gray-200 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-40"
          >
            Вперёд
          </button>
        </div>
      </div>
    </div>
  );
}
