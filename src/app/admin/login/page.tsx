import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { Flash } from "@/components/admin-ui";

export const metadata: Metadata = { title: "Admin login", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  if (await isAdmin()) redirect("/admin");
  const sp = await searchParams;
  return (
    <div className="grid min-h-dvh place-items-center bg-stone-900 px-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-500 text-white">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M3 18 9.5 7l3.6 6.2L15 10l6 8H3Z" /></svg>
          </span>
          <h1 className="mt-4 text-xl font-extrabold text-white">Admin panel</h1>
          <p className="text-sm text-stone-400">Sign in to manage orders</p>
        </div>
        <form method="post" action="/api/admin/login" className="card p-6">
          <Flash sp={sp} />
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" autoFocus className="input" />
          <button className="btn-primary mt-5 w-full">Sign in</button>
        </form>
      </div>
    </div>
  );
}
