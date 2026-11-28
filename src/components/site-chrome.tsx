import Link from "next/link";
import type { PublicBusiness } from "@/lib/settings";
import { prettyPhone } from "@/lib/phone";
import { waLink } from "@/lib/whatsapp";
import { FacebookIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { MobileNav } from "./mobile-nav";

export const NAV = [
  { href: "/#products", label: "Products" },
  { href: "/#calculator", label: "CFT Calculator" },
  { href: "/#how-to-order", label: "How to order" },
  { href: "/track", label: "Track order" },
  { href: "/#contact", label: "Contact" },
];

function Logo({ name }: { name: string }) {
  return (
    <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={`${name} — home`}>
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-500 text-white shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <path d="M3 18 9.5 7l3.6 6.2L15 10l6 8H3Z" />
        </svg>
      </span>
      <span className="truncate text-[15px] font-extrabold leading-tight tracking-tight text-ink sm:text-base">{name}</span>
    </Link>
  );
}

export function SiteHeader({ biz }: { biz: PublicBusiness }) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/75">
      <div className="container-x flex h-16 items-center justify-between gap-3">
        <Logo name={biz.displayName} />
        <nav className="hidden items-center gap-6 text-sm font-medium text-stone-600 lg:flex" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-ink">{n.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {biz.phone && (
            <a href={`tel:${biz.phone}`} className="btn-outline btn-sm hidden sm:inline-flex">
              <PhoneIcon className="h-4 w-4" /> {prettyPhone(biz.phone)}
            </a>
          )}
          <Link href="/order" className="btn-primary btn-sm">Order now</Link>
          <MobileNav items={NAV} />
        </div>
      </div>
    </header>
  );
}

type FooterProduct = { id: string; name: string; nameBn: string | null; sizes: { id: string; label: string }[] };

/** Layered "strata" band — sand and stone layers — gives the footer its own identity. */
function StrataBand() {
  return (
    <div aria-hidden className="relative -mb-px h-16 w-full overflow-hidden sm:h-20">
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 40 C 180 10, 360 70, 540 44 S 900 8, 1080 38 S 1320 70, 1440 30 V120 H0Z" fill="#fcbb4d" opacity="0.55" />
        <path d="M0 62 C 220 34, 420 92, 640 64 S 1000 34, 1200 66 S 1380 80, 1440 58 V120 H0Z" fill="#d95c06" opacity="0.55" />
        <path d="M0 84 C 240 64, 480 108, 720 86 S 1140 62, 1440 88 V120 H0Z" fill="#1c1917" />
      </svg>
    </div>
  );
}

export function SiteFooter({ biz, products }: { biz: PublicBusiness; products: FooterProduct[] }) {
  const year = new Date().getFullYear();
  const wa = biz.whatsappIntl ? waLink(biz.whatsappIntl, "Assalamu Alaikum, I want to know today's price of sand/stone.") : "";
  return (
    <footer className="mt-24">
      <StrataBand />
      <div className="relative overflow-hidden bg-ink text-stone-300">
        {/* pebble texture */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #fff 1.5px, transparent 2px), radial-gradient(circle at 70% 60%, #fff 1px, transparent 1.5px), radial-gradient(circle at 40% 80%, #fff 2px, transparent 2.5px)", backgroundSize: "60px 60px, 40px 40px, 90px 90px" }} />

        {/* CTA strip */}
        <div className="container-x relative">
          <div className="-mt-2 flex flex-col items-start justify-between gap-5 rounded-2xl border border-white/10 bg-gradient-to-r from-brand-600 to-brand-500 p-6 text-white shadow-xl shadow-black/30 sm:flex-row sm:items-center sm:p-8">
            <div>
              <p className="text-xl font-extrabold sm:text-2xl">Need sand or stone for your project?</p>
              <p className="mt-1 text-brand-50">Order online or message us for today&apos;s rate · আজকের দাম জানতে যোগাযোগ করুন</p>
            </div>
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <Link href="/order" className="btn bg-white text-ink hover:bg-stone-100">Order now</Link>
              {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="btn bg-ink/90 text-white hover:bg-ink"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> WhatsApp</a>}
            </div>
          </div>
        </div>

        <div className="container-x relative grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-500 text-white">
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M3 18 9.5 7l3.6 6.2L15 10l6 8H3Z" /></svg>
              </span>
              <p className="text-lg leading-tight font-extrabold text-white">{biz.displayName}</p>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-stone-400">{biz.tagline}</p>
            <div className="mt-5 flex items-center gap-2">
              {biz.facebookUrl && (
                <a href={biz.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label="Facebook page (opens in a new tab)" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 ring-1 ring-white/15 transition hover:bg-[#1877F2] hover:ring-[#1877F2]">
                  <FacebookIcon className="h-4 w-4 text-white" />
                </a>
              )}
              {wa && (
                <a href={wa} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp (opens in a new tab)" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 ring-1 ring-white/15 transition hover:bg-[#25D366] hover:ring-[#25D366]">
                  <WhatsAppIcon className="h-4 w-4 text-white" />
                </a>
              )}
              {biz.phone && (
                <a href={`tel:${biz.phone}`} aria-label="Call us" className="grid h-10 w-10 place-items-center rounded-full bg-white/5 ring-1 ring-white/15 transition hover:bg-brand-500 hover:ring-brand-500">
                  <PhoneIcon className="h-4 w-4 text-white" />
                </a>
              )}
            </div>
          </div>

          {/* Products */}
          <div className="lg:col-span-3">
            <p className="footer-h">Products</p>
            <ul className="mt-4 space-y-4 text-sm">
              {products.map((p) => (
                <li key={p.id}>
                  <Link href={`/order?product=${p.id}`} className="font-semibold text-white hover:text-brand-300">{p.name}{p.nameBn && <span className="font-normal text-stone-500"> · {p.nameBn}</span>}</Link>
                  {p.sizes.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {p.sizes.map((s) => <span key={s.id} className="rounded-md border border-brand-400/30 bg-brand-500/10 px-2 py-0.5 text-xs font-semibold text-brand-200">{s.label}</span>)}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div className="lg:col-span-2">
            <p className="footer-h">Quick links</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {[["/order", "Place an order"], ["/track", "Track order"], ["/#products", "Prices & sizes"], ["/#calculator", "CFT calculator"], ["/#how-to-order", "How to order"]].map(([href, label]) => (
                <li key={href}><Link href={href!} className="group inline-flex items-center gap-2 hover:text-white"><span className="h-px w-3 bg-brand-500 transition-all group-hover:w-5" />{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="sm:col-span-2 lg:col-span-3">
            <p className="footer-h">Contact</p>
            <ul className="mt-4 space-y-3 text-sm">
              {biz.whatsappIntl && (
                <li><a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white"><span className="footer-ic"><WhatsAppIcon className="h-4 w-4 text-[#25D366]" /></span><span><span className="block text-xs text-stone-500">WhatsApp</span>{prettyPhone(biz.whatsapp || biz.phone)}</span></a></li>
              )}
              {biz.phone && biz.phone !== biz.whatsapp && (
                <li><a href={`tel:${biz.phone}`} className="flex items-center gap-3 hover:text-white"><span className="footer-ic"><PhoneIcon className="h-4 w-4 text-brand-400" /></span><span><span className="block text-xs text-stone-500">Phone</span>{prettyPhone(biz.phone)}</span></a></li>
              )}
              {biz.facebookUrl && (
                <li><a href={biz.facebookUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 hover:text-white"><span className="footer-ic"><FacebookIcon className="h-4 w-4 text-[#1877F2]" /></span><span><span className="block text-xs text-stone-500">Facebook</span>Visit our page</span></a></li>
              )}
              <li className="flex items-center gap-3"><span className="footer-ic"><MapPinIcon className="h-4 w-4 text-brand-400" /></span><span><span className="block text-xs text-stone-500">Location</span>{biz.address}</span></li>
              {biz.email && <li className="pl-12"><a className="hover:text-white" href={`mailto:${biz.email}`}>{biz.email}</a></li>}
              {biz.businessHours && <li className="pl-12 text-stone-400">{biz.businessHours}</li>}
            </ul>
          </div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="container-x flex flex-col gap-2 py-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
            <p>© {year} {biz.displayName}. All rights reserved.</p>
            <p className="flex items-center gap-1.5"><MapPinIcon className="h-3.5 w-3.5" /> Bhulaganj, Sylhet, Bangladesh · ভোলাগঞ্জ, সিলেট</p>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat({ biz }: { biz: PublicBusiness }) {
  if (!biz.whatsappIntl) return null;
  return (
    <a
      href={waLink(biz.whatsappIntl, "Assalamu Alaikum, I want to know today's price of sand/stone.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed right-4 bottom-4 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition hover:scale-105 sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  );
}
