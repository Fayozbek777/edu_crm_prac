// src/features/leads/LeadsPage.tsx
import { useState } from "react";
import {
  LeadsCard,
  LeadsTable,
  LeadsFilters,
  LeadsForm,
} from "../../features/leads/index";

import type {
  Lead,
  LeadListParams,
} from "../../features/leads/types/leads.types";
import { useLeadsList } from "../../features/leads/model/leads.queries";

export function LeadsPage() {
  const [params, setParams] = useState<LeadListParams>({
    page: 1,
    ordering: "-created_at",
  });

  const { data, isLoading, isFetching, error, refetch } = useLeadsList(params);

  const items = data?.results ?? [];
  const count = data?.count ?? 0;

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | undefined>(undefined);

  const openCreate = () => {
    setEditing(undefined);
    setIsFormOpen(true);
  };
  const openEdit = (lead: Lead) => {
    setEditing(lead);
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
          <h1 className="text-xl font-semibold text-gray-900">Лиды</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            Заявки и потенциальные студенты
          </p>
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
            + Добавить лид
          </button>
        </div>
      </div>

      {/* Фильтры */}
      <div className="mb-4">
        <LeadsFilters params={params} onChange={setParams} />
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
          <p className="text-sm font-medium text-gray-900">Лидов не найдено</p>
          <p className="mt-1 text-sm text-gray-500">
            Измените фильтры или добавьте новый лид.
          </p>
          <button
            onClick={openCreate}
            className="mt-4 rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-primary-hover)]"
          >
            + Добавить лид
          </button>
        </div>
      ) : (
        <>
          {/* Десктоп: таблица */}
          <div className="hidden md:block">
            <LeadsTable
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
            {items.map((l) => (
              <LeadsCard key={l.id} lead={l} onEdit={openEdit} />
            ))}
          </div>
        </>
      )}

      {/* Модалка */}
      {isFormOpen && <LeadsForm lead={editing} onClose={closeForm} />}
    </div>
  );
}

export default LeadsPage;
