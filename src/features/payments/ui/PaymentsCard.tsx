// src/features/payments/ui/PaymentsCard.tsx
import type { Payment } from "../types/payments.types";
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
} from "../../../shared/constants/statuses";
import { formatMoney } from "../../../shared/lib/formatMoney";
import { useDeletePaymentMutation } from "../model/payments.queries";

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

export function PaymentsCard({
  payment,
  onEdit,
}: {
  payment: Payment;
  onEdit: (p: Payment) => void;
}) {
  const remove = useDeletePaymentMutation();

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            {payment.student_name || "Без имени"}
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            {PAYMENT_METHOD[payment.method] ?? payment.method} · ID {payment.id}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => onEdit(payment)}
            className="text-xs font-medium text-gray-600 transition hover:text-gray-900"
          >
            Изменить
          </button>
          <button
            onClick={() => {
              if (confirm("Удалить платёж?")) remove.mutate(payment.id);
            }}
            disabled={remove.isPending}
            className="text-xs font-medium text-red-600 transition hover:text-red-700 disabled:opacity-50"
          >
            Удалить
          </button>
        </div>
      </div>

      <dl className="mt-3 grid grid-cols-1 gap-1 text-xs text-gray-600">
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">Сумма</dt>
          <dd className="font-medium text-gray-900">
            {formatMoney(payment.amount)}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">Статус</dt>
          <dd>
            <StatusBadge status={payment.status} />
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">Период</dt>
          <dd>{payment.period_month || "—"}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">Оплачено</dt>
          <dd>
            {payment.paid_at
              ? new Date(payment.paid_at).toLocaleDateString("ru-RU")
              : "—"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
