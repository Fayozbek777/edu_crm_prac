// src/features/leads/ui/LeadsForm.tsx
import { useEffect, useState } from "react";
import { useCreateLead, useUpdateLead } from "../model/leads.queries";
import type { Lead } from "../types/leads.types";
import {
  LEAD_SOURCE,
  LEAD_STATUS,
  toOptions,
} from "../../../shared/constants/statuses";
import type {
  LeadSource,
  LeadStatus,
} from "../../../shared/constants/statuses";
import {
  extractPhoneDigits,
  normalizePhone,
} from "../../../shared/lib/formatPhone";
import { formatEmail } from "../../../shared/lib/formatEmail";
import { PhoneInput } from "../../../shared/ui/PhoneInput";

const STATUS_OPTIONS = toOptions(LEAD_STATUS);
const SOURCE_OPTIONS = toOptions(LEAD_SOURCE);

interface Props {
  lead?: Lead;
  onClose: () => void;
}

const empty = {
  full_name: "",
  phone: "",
  email: "",
  source: "OTHER" as LeadSource,
  status: "NEW" as LeadStatus,
  comment: "",
  next_contact_date: "",
};

export function LeadsForm({ lead, onClose }: Props) {
  const isEdit = Boolean(lead);
  const createMutation = useCreateLead();
  const updateMutation = useUpdateLead();
  const saving = createMutation.isPending || updateMutation.isPending;

  const [form, setForm] = useState(empty);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (lead) {
      setForm({
        full_name: lead.full_name ?? "",
        phone: extractPhoneDigits(lead.phone),
        email: lead.email ?? "",
        source: lead.source,
        status: lead.status,
        comment: lead.comment ?? "",
        next_contact_date: lead.next_contact_date ?? "",
      });
    } else {
      setForm(empty);
    }
  }, [lead]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!form.full_name.trim()) {
      setErr("Укажите ФИО");
      return;
    }
    if (form.phone.length !== 9) {
      setErr("Введите телефон полностью: 9 цифр");
      return;
    }

    const payload = {
      full_name: form.full_name.trim(),
      phone: normalizePhone(form.phone),
      email: form.email.trim() || undefined,
      source: form.source,
      status: form.status,
      comment: form.comment.trim() || undefined,
      next_contact_date: form.next_contact_date || null,
    };

    try {
      if (isEdit && lead) {
        await updateMutation.mutateAsync({ id: lead.id, data: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      onClose();
    } catch (e: any) {
      const details = e?.response?.data?.details;
      if (details && typeof details === "object") {
        const [field, msgs] = Object.entries(details)[0] ?? [];
        setErr(
          field
            ? `${field}: ${(msgs as string[]).join(", ")}`
            : "Ошибка валидации",
        );
      } else {
        setErr(e?.response?.data?.message ?? "Не удалось сохранить");
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-lg font-semibold text-gray-900">
          {isEdit ? "Редактировать лид" : "Новый лид"}
        </h2>

        {err && (
          <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {err}
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field label="ФИО" required full>
            <input
              required
              value={form.full_name}
              onChange={(e) => set("full_name", e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Телефон" required>
            <PhoneInput
              required
              value={form.phone}
              onChange={(digits) => set("phone", digits)}
            />
          </Field>

          <Field label="Email">
            <input
              type="email"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              onBlur={() => {
                const f = formatEmail(form.email);
                set("email", f === "—" ? "" : f);
              }}
              className={inputCls}
            />
          </Field>

          <Field label="Источник">
            <select
              value={form.source}
              onChange={(e) => set("source", e.target.value as LeadSource)}
              className={inputCls}
            >
              {SOURCE_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Статус">
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value as LeadStatus)}
              className={inputCls}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Следующий контакт" full>
            <input
              type="date"
              value={form.next_contact_date}
              onChange={(e) => set("next_contact_date", e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Комментарий" full>
            <textarea
              rows={3}
              value={form.comment}
              onChange={(e) => set("comment", e.target.value)}
              className={inputCls}
            />
          </Field>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Отмена
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--color-primary-hover)] disabled:opacity-50"
          >
            {saving ? "Сохранение…" : isEdit ? "Сохранить" : "Создать"}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-[var(--color-primary)] focus:outline-none";

function Field({
  label,
  required,
  full,
  children,
}: {
  label: string;
  required?: boolean;
  full?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className={full ? "sm:col-span-2" : ""}>
      <span className="mb-1 block text-xs font-medium text-gray-600">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </span>
      {children}
    </label>
  );
}
