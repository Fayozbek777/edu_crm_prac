// src/features/payments/ui/PaymentsForm.tsx
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  useCreatePaymentMutation,
  useUpdatePaymentMutation,
} from "../model/payments.queries";
import type { Payment } from "../types/payments.types";
import {
  PAYMENT_METHOD,
  PAYMENT_STATUS,
  toOptions,
} from "../../../shared/constants/statuses";
import type {
  PaymentMethod,
  PaymentStatus,
} from "../../../shared/constants/statuses";
import { apiClient } from "../../../shared/api/client";
import { endpoints } from "../../../shared/api/endpoints";
import { useDebounce } from "../../../shared/hooks/useDebounce";

const STATUS_OPTIONS = toOptions(PAYMENT_STATUS);
const METHOD_OPTIONS = toOptions(PAYMENT_METHOD);

const MAX_AMOUNT = 5_000_000;

function currentMonth(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
function today(): string {
  return new Date().toISOString().slice(0, 10);
}
function formatAmount(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  const n = Math.min(Number(digits), MAX_AMOUNT);
  return n.toLocaleString("ru-RU").replace(/,/g, " ");
}
function parseAmount(formatted: string): number {
  const digits = formatted.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

/** Загружаем студентов по строке поиска (debounced извне) */
async function searchStudents(search: string) {
  const res = await apiClient.get(endpoints.students.getStudents, {
    params: { search: search || undefined, page: 1 },
  });
  const list = (res.data?.results ?? res.data ?? []) as any[];
  return list.map((s) => ({
    id: s.id as number,
    label:
      s.full_name ||
      [s.last_name, s.first_name, s.middle_name].filter(Boolean).join(" ") ||
      `ID ${s.id}`,
  }));
}

/** Загружаем группы по строке поиска */
async function searchGroups(search: string) {
  const res = await apiClient.get(endpoints.groups.getGroups, {
    params: { search: search || undefined, page: 1 },
  });
  const list = (res.data?.results ?? res.data ?? []) as any[];
  return list.map((g) => ({
    id: g.id as number,
    label: g.name || g.title || `ID ${g.id}`,
  }));
}

interface Props {
  payment?: Payment;
  onClose: () => void;
}

const empty = {
  amount: "",
  method: "CASH" as PaymentMethod,
  status: "PAID" as PaymentStatus,
  paid_at: today(),
  period_month: currentMonth(),
  comment: "",
  student: "" as number | "",
  group: "" as number | "",
};

export function PaymentsForm({ payment, onClose }: Props) {
  const isEdit = Boolean(payment);
  const createMutation = useCreatePaymentMutation();
  const updateMutation = useUpdatePaymentMutation();
  const saving = createMutation.isPending || updateMutation.isPending;

  const [form, setForm] = useState(empty);
  const [err, setErr] = useState<string | null>(null);

  // Подписи выбранных (для отображения в поле при редактировании)
  const [studentLabel, setStudentLabel] = useState<string>("");
  const [groupLabel, setGroupLabel] = useState<string>("");

  useEffect(() => {
    if (payment) {
      setForm({
        amount: formatAmount(payment.amount ?? ""),
        method: payment.method,
        status: payment.status,
        paid_at: payment.paid_at?.slice(0, 10) ?? today(),
        period_month: payment.period_month ?? currentMonth(),
        comment: "",
        student: payment.student ?? "",
        group: payment.group ?? "",
      });
      setStudentLabel(
        (payment as any).student_name ??
          (payment.student ? `ID ${payment.student}` : ""),
      );
      setGroupLabel(
        (payment as any).group_name ??
          (payment.group ? `ID ${payment.group}` : ""),
      );
    } else {
      setForm(empty);
      setStudentLabel("");
      setGroupLabel("");
    }
  }, [payment]);

  const set = <K extends keyof typeof form>(k: K, v: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    const amountNum = parseAmount(form.amount);
    if (!amountNum || amountNum <= 0) {
      setErr("Укажите сумму больше нуля");
      return;
    }
    if (amountNum > MAX_AMOUNT) {
      setErr(`Максимальная сумма — ${MAX_AMOUNT.toLocaleString("ru-RU")}`);
      return;
    }
    if (form.student === "") {
      setErr("Выберите студента");
      return;
    }
    if (form.group === "") {
      setErr("Выберите группу");
      return;
    }
    if (!form.period_month) {
      setErr("Укажите период");
      return;
    }

    const payload = {
      amount: String(amountNum),
      method: form.method,
      status: form.status,
      paid_at: form.paid_at,
      period_month: form.period_month,
      comment: form.comment.trim(),
      student: Number(form.student),
      group: Number(form.group),
    };

    try {
      if (isEdit && payment) {
        await updateMutation.mutateAsync({ id: payment.id, payload });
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
          {isEdit ? "Редактировать платёж" : "Новый платёж"}
        </h2>

        {err && (
          <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {err}
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Field
            label="Сумма"
            required
            hint={`макс. ${MAX_AMOUNT.toLocaleString("ru-RU")}`}
          >
            <input
              required
              inputMode="numeric"
              value={form.amount}
              onChange={(e) => set("amount", formatAmount(e.target.value))}
              placeholder="0"
              className={inputCls}
            />
            <p className="mt-1 text-xs text-gray-500">
              {parseAmount(form.amount).toLocaleString("ru-RU")} soʻm
            </p>
          </Field>

          <Field label="Дата оплаты" required>
            <input
              required
              type="date"
              value={form.paid_at}
              onChange={(e) => set("paid_at", e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Период (месяц)" required>
            <input
              required
              type="month"
              value={form.period_month}
              onChange={(e) => set("period_month", e.target.value)}
              className={inputCls}
            />
          </Field>

          <Field label="Метод">
            <select
              value={form.method}
              onChange={(e) => set("method", e.target.value as PaymentMethod)}
              className={inputCls}
            >
              {METHOD_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Статус">
            <select
              value={form.status}
              onChange={(e) => set("status", e.target.value as PaymentStatus)}
              className={inputCls}
            >
              {STATUS_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Студент" required>
            <SearchSelect
              value={form.student}
              valueLabel={studentLabel}
              placeholder="Найти студента по ФИО или телефону…"
              fetcher={searchStudents}
              onChange={(id, label) => {
                set("student", id);
                setStudentLabel(label);
              }}
            />
          </Field>

          <Field label="Группа" required>
            <SearchSelect
              value={form.group}
              valueLabel={groupLabel}
              placeholder="Найти группу по названию…"
              fetcher={searchGroups}
              onChange={(id, label) => {
                set("group", id);
                setGroupLabel(label);
              }}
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

/* =================== SearchSelect =================== */

interface Option {
  id: number;
  label: string;
}

function SearchSelect({
  value,
  valueLabel,
  placeholder,
  fetcher,
  onChange,
}: {
  value: number | "";
  valueLabel: string;
  placeholder: string;
  fetcher: (search: string) => Promise<Option[]>;
  onChange: (id: number, label: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const debounced = useDebounce(input, 300);

  const query = useQuery({
    queryKey: ["search-select", placeholder, debounced],
    queryFn: () => fetcher(debounced),
    enabled: open,
    staleTime: 30_000,
  });

  const options = query.data ?? [];

  const display = open ? input : valueLabel || "";

  return (
    <div className="relative">
      <input
        type="text"
        value={display}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setInput("");
        }}
        onChange={(e) => setInput(e.target.value)}
        onBlur={() => {
          // даём клику по опции сработать
          setTimeout(() => setOpen(false), 150);
        }}
        className={inputCls}
      />

      {open && (
        <div className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {query.isLoading && (
            <div className="px-3 py-2 text-xs text-gray-500">Загрузка…</div>
          )}
          {!query.isLoading && options.length === 0 && (
            <div className="px-3 py-2 text-xs text-gray-500">
              Ничего не найдено
            </div>
          )}
          {options.map((o) => (
            <button
              type="button"
              key={o.id}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(o.id, o.label);
                setOpen(false);
                setInput("");
              }}
              className={`block w-full px-3 py-2 text-left text-sm transition hover:bg-gray-50 ${
                value === o.id ? "bg-blue-50 text-blue-700" : "text-gray-900"
              }`}
            >
              <span className="mr-2 text-xs text-gray-400">#{o.id}</span>
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* =================== Field =================== */

const inputCls =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 transition focus:border-[var(--color-primary)] focus:outline-none";

function Field({
  label,
  required,
  full,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  full?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className={full ? "sm:col-span-2" : ""}>
      <span className="mb-1 flex items-center justify-between text-xs font-medium text-gray-600">
        <span>
          {label}
          {required && <span className="text-red-500"> *</span>}
        </span>
        {hint && <span className="text-gray-400 font-normal">{hint}</span>}
      </span>
      {children}
    </label>
  );
}
