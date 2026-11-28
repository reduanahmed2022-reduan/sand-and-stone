import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getPublicBusiness } from "@/lib/settings";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const NAV = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products & prices" },
  { href: "/admin/settings", label: "Business settings" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const biz = await getPublicBusiness();
  return (
    <div className="min-h-dvh bg-stone-100">
      <header className="sticky top-0 z-30 border-b border-stone-800 bg-stone-900 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="truncate font-extrabold">{biz.displayName} <span className="font-normal text-stone-400">· Admin</span></Link>
          <div className="flex shrink-0 items-center gap-2">
            <Link href="/" target="_blank" className="hidden rounded-lg px-3 py-1.5 text-sm text-stone-300 hover:bg-white/10 sm:inline">View site ↗</Link>
            <form method="post" action="/api/admin/logout"><button className="rounded-lg bg-white/10 px-3 py-1.5 text-sm hover:bg-white/20">Log out</button></form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2 pb-2 text-sm" aria-label="Admin">
          {NAV.map((n) => <Link key={n.href} href={n.href} className="shrink-0 rounded-lg px-3 py-1.5 text-stone-300 hover:bg-white/10 hover:text-white">{n.label}</Link>)}
        </nav>
      </header>
      {!biz.hasName && (
        <div className="border-b border-amber-200 bg-amber-50">
          <p className="mx-auto max-w-7xl px-4 py-2 text-sm text-amber-900">
            Your business name is not set yet — the site shows &quot;{biz.displayName}&quot;. <Link href="/admin/settings" className="font-semibold underline">Add it in Business settings</Link>.
          </p>
        </div>
      )}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:py-8">{children}</main>
    </div>
  );
}
