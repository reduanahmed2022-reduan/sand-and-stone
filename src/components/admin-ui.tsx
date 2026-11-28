import type { OrderStatus } from "@/db/schema";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/format";

export function Flash({ sp }: { sp: Record<string, string | string[] | undefined> }) {
  const ok = typeof sp.ok === "string" ? sp.ok.slice(0, 300) : "";
  const error = typeof sp.error === "string" ? sp.error.slice(0, 300) : "";
  if (!ok && !error) return null;
  return (
    <div role={error ? "alert" : "status"} className={`mb-6 rounded-xl px-4 py-3 text-sm font-medium ring-1 ${error ? "bg-red-50 text-red-700 ring-red-200" : "bg-emerald-50 text-emerald-800 ring-emerald-200"}`}>
      {error || ok}
    </div>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}

export function PageHeader({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h1 className="text-2xl font-extrabold tracking-tight text-ink">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
