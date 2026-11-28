import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-[70dvh] place-items-center px-4 text-center">
      <div>
        <p className="text-6xl font-extrabold text-brand-500">404</p>
        <h1 className="mt-3 text-2xl font-extrabold text-ink">Page not found</h1>
        <p className="mt-2 text-stone-600">The page you are looking for doesn&apos;t exist.</p>
        <div className="mt-6 flex justify-center gap-3"><Link href="/" className="btn-primary">Go home</Link><Link href="/order" className="btn-outline">Place an order</Link></div>
      </div>
    </div>
  );
}
