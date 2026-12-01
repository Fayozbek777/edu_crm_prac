// src/features/payments/ui/PaymentsTable.tsx
import type { Payment } from "../types/payments.types";
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
} from "../../../shared/constants/statuses";
import { formatMoney } from "../../../shared/lib/formatMoney";
import { useDeletePaymentMutation } from "../model/payments.queries";

const PAGE_SIZE = 10;

interface Props {
  items: Payment[];
  count: number;
  page: number;
  isFetching: boolean;
  onPageChange: (page: number) => void;
  onEdit: (p: Payment) => void;
}

function StatusBadge({ status }: { status: Payment["status"] }) {
  const color: Record<string, string> = {
    PAID: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    PENDING: "bg-amber-50 text-amber-700 ring-amber-200",
    FAILED: "bg-red-50 text-red-700 ring-red-200",
    REFUNDED: "bg-gray-100 text-gray-600 ring-gray-200",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${
        color[status] ?? "bg-gray-100 text-gray-600 ring-gray-200"
      }`}
    >
      {PAYMENT_STATUS[status] ?? status ?? "—"}
    </span>
  );
}

export function PaymentsTable({
  items,
  count,
  page,
  isFetching,
  onPageChange,
  onEdit,
}: Props) {
  const remove = useDeletePaymentMutation();
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
        <p className="text-sm font-medium text-gray-900">Платежей не найдено</p>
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
                Студент
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Сумма
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Метод
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Статус
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Период
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Оплачено
              </th>
              <th className="px-4 py-3 text-left font-medium text-gray-500">
                Создан
              </th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {items.map((p) => (
              <tr key={p.id} className="transition hover:bg-gray-50">
                <td className="px-4 py-3 text-gray-500">{p.id}</td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {p.student_name || "—"}
                </td>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {formatMoney(p.amount)}
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {PAYMENT_METHOD[p.method] ?? p.method ?? "—"}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3 text-gray-700">
                  {p.period_month || "—"}
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {p.paid_at
                    ? new Date(p.paid_at).toLocaleDateString("ru-RU")
                    : "—"}
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {new Date(p.created_at).toLocaleDateString("ru-RU")}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    onClick={() => onEdit(p)}
                    className="rounded-md px-2 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
                  >
                    Изменить
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("Удалить платёж?")) remove.mutate(p.id);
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
