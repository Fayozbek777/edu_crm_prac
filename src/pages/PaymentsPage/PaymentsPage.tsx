// src/features/payments/PaymentsPage.tsx
import { useState } from "react";
import { PaymentsCard } from "../../features/payments/ui/PaymentsCard";
import { PaymentsFilters } from "../../features/payments/ui/PaymentsFilters";
import { PaymentsForm } from "../../features/payments/ui/PaymentsForm";
import { PaymentsTable } from "../../features/payments/ui/PaymentsTable";
import type {
  Payment,
  PaymentListParams,
} from "../../features/payments/types/payments.types";
import { usePaymentsQuery } from "../../features/payments/model/payments.queries";

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function PaymentsPage() {
  const [params, setParams] = useState<PaymentListParams>({
    page: 1,
    ordering: "-created_at",
    period_month: currentMonth(),
  });

  const { data, isLoading, isFetching, error, refetch } =
    usePaymentsQuery(params);

  const items = data?.results ?? [];
  const count = data?.count ?? 0;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Payment | undefined>(undefined);

  const openCreate = () => {
    setEditing(undefined);
    setIsFormOpen(true);
  };
  const openEdit = (payment: Payment) => {
    setEditing(payment);
    setIsFormOpen(true);
  };
  const closeForm = () => {
    setIsFormOpen(false);
    setEditing(undefined);
  };

  return (
    <div className="container-responsive py-6">
      {/* Шапка */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">Платежи</h1>
          <p className="mt-0.5 text-sm text-gray-500">Учёт оплат студентов</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center justify-center rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
          >
            Обновить
          </button>
          <button
            onClick={openCreate}
            className="inline-flex items-center justify-center rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            + Добавить платёж
          </button>
        </div>
      </div>

      {/* Фильтры */}
      <div className="mb-4">
        <PaymentsFilters params={params} onChange={setParams} />
      </div>

      {/* Ошибка */}
      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {(error as any)?.response?.data?.message ?? "Ошибка загрузки"}
        </div>
      )}

      {/* Контент */}
      {isLoading ? (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm text-gray-500">
          Загрузка…
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-gray-900">
            Платежей не найдено
          </p>
          <p className="mt-1 text-sm text-gray-500">
            Измените фильтры или добавьте новый платёж.
          </p>
          <button
            onClick={openCreate}
            className="mt-4 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            + Добавить платёж
          </button>
        </div>
      ) : (
        <>
          {/* Десктоп: таблица */}
          <div className="hidden md:block">
            <PaymentsTable
              items={items}
              count={count}
              page={params.page ?? 1}
              isFetching={isFetching}
              onPageChange={(page) => setParams((p) => ({ ...p, page }))}
              onEdit={openEdit}
            />
          </div>

          {/* Мобилка: карточки */}
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {items.map((p) => (
              <PaymentsCard key={p.id} payment={p} onEdit={openEdit} />
            ))}
          </div>
        </>
      )}

      {/* Модалка */}
      {isFormOpen && <PaymentsForm payment={editing} onClose={closeForm} />}
    </div>
  );
}

export default PaymentsPage;
