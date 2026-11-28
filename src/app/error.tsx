"use client";
import Link from "next/link";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="grid min-h-[70dvh] place-items-center px-4 text-center">
      <div>
        <h1 className="text-2xl font-extrabold text-ink">Something went wrong</h1>
        <p className="mt-2 text-stone-600">Please try again. If it keeps happening, call or WhatsApp us.</p>
        <div className="mt-6 flex justify-center gap-3"><button onClick={reset} className="btn-primary">Try again</button><Link href="/" className="btn-outline">Go home</Link></div>
      </div>
    </div>
  );
}
