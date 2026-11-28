"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MenuIcon } from "./icons";

export function MobileNav({ items }: { items: { href: string; label: string }[] }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  return (
    <div className="min-[1080px]:hidden">
      <button
        type="button"
        className="grid h-10 w-10 place-items-center rounded-lg border border-[#d8d1c2] bg-white text-ink"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <MenuIcon />
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full border-b border-[#d8d1c2] bg-sand shadow-lg">
          <nav className="bs-wrap flex flex-col py-2" aria-label="Mobile">
            {items.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)} className="border-b border-[#e2dccf] py-3 text-base font-semibold text-ink last:border-0">
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
