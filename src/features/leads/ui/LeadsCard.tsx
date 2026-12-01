// src/features/leads/ui/LeadsCard.tsx
import type { Lead } from "../types/leads.types";
import type {
  LeadSource,
  LeadStatus,
} from "../../../shared/constants/statuses";
import { LEAD_SOURCE, LEAD_STATUS } from "../../../shared/constants/statuses";
import { formatPhone } from "../../../shared/lib/formatPhone";
import { formatEmail } from "../../../shared/lib/formatEmail";
import { useRemoveLead } from "../model/leads.queries";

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

export function LeadsCard({
  lead,
  onEdit,
}: {
  lead: Lead;
  onEdit: (l: Lead) => void;
}) {
  const remove = useRemoveLead();

  return (
    <article className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-gray-900">
            {lead.full_name || "Без имени"}
          </h3>
          <p className="mt-0.5 text-xs text-gray-500">
            {LEAD_SOURCE[lead.source as LeadSource] ?? lead.source} · ID{" "}
            {lead.id}
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            onClick={() => onEdit(lead)}
            className="text-xs font-medium text-gray-600 transition hover:text-gray-900"
          >
            Изменить
          </button>
          <button
            onClick={() => {
              if (confirm("Удалить лид?")) remove.mutate(lead.id);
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
          <dt className="text-gray-400">Телефон</dt>
          <dd>{formatPhone(lead.phone)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">Email</dt>
          <dd className="truncate">{formatEmail(lead.email)}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">Статус</dt>
          <dd>
            <StatusBadge status={lead.status} />
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-gray-400">След. контакт</dt>
          <dd>
            {lead.next_contact_date
              ? new Date(lead.next_contact_date).toLocaleDateString("ru-RU")
              : "—"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
