import Link from "next/link";
import type { PublicBusiness } from "@/lib/settings";
import { normalizeBdPhone, prettyPhone } from "@/lib/phone";
import { waLink } from "@/lib/whatsapp";
import { FacebookIcon, PhoneIcon, WhatsAppIcon } from "./icons";
import { MobileNav } from "./mobile-nav";

export const NAV = [
  { href: "/#samples", label: "Samples" },
  { href: "/#products", label: "Materials" },
  { href: "/#calculator", label: "Calculator" },
  { href: "/#how-to-order", label: "How to order" },
  { href: "/order", label: "Order now · অর্ডার" },
  { href: "/track", label: "Track order · অর্ডার ট্র্যাক" },
  { href: "/#contact", label: "Contact" },
];

export const ORDER_WA_TEXT = "Assalamu Alaikum, I want to order river sand / stone from Bhulaganj. Please tell me today's price including delivery.";

/** tel: link in international form when the number is a valid BD mobile. */
export function telHref(phone: string): string {
  const n = normalizeBdPhone(phone);
  return n ? `tel:+88${n}` : `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mapsHref(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address || "Bhulaganj, Sylhet, Bangladesh")}`;
}

export function SiteHeader({ biz }: { biz: PublicBusiness }) {
  return (
    <header className="bs-nav">
      <div className="bs-wrap bs-nav-inner">
        <Link href="/" className="bs-brand" aria-label={`${biz.displayName} — home`}>
          <span className="bs-brand-name">{biz.displayName}</span>
          <span className="bs-brand-sub">River Sand &amp; Stone Supplier · Bhulaganj, Sylhet</span>
        </Link>
        <nav className="bs-nav-links" aria-label="Main">
          {NAV.filter((n) => n.href !== "/order" && n.href !== "/track").map((n) => (
            <Link key={n.href} href={n.href}>{n.label}</Link>
          ))}
        </nav>
        <div className="bs-nav-actions">
          {biz.whatsappIntl && (
            <a href={waLink(biz.whatsappIntl, ORDER_WA_TEXT)} target="_blank" rel="noopener noreferrer" className="bs-btn bs-btn-wa bs-btn-small bs-nav-wa" aria-label={`WhatsApp ${prettyPhone(biz.whatsapp || biz.phone)}`}>
              <WhatsAppIcon className="h-4 w-4" /> {prettyPhone(biz.whatsapp || biz.phone)}
            </a>
          )}
          <Link href="/track" className="bs-nav-track" title="অর্ডার ট্র্যাক">Track order</Link>
          <Link href="/order" className="bs-nav-cta">Order now</Link>
          <MobileNav items={NAV} />
        </div>
      </div>
    </header>
  );
}

type FooterProduct = { id: string; name: string; nameBn: string | null; sizes: { id: string; label: string }[] };

export function SiteFooter({ biz, products }: { biz: PublicBusiness; products: FooterProduct[] }) {
  const year = new Date().getFullYear();
  const wa = biz.whatsappIntl ? waLink(biz.whatsappIntl, ORDER_WA_TEXT) : "";
  const phoneLabel = biz.phone ? prettyPhone(biz.phone) : "";
  const waLabel = prettyPhone(biz.whatsapp || biz.phone);
  const address = biz.address || "Bhulaganj, Sylhet, Bangladesh";
  return (
    <footer className="bs-footer">
      <div className="bs-foot-strata" aria-hidden="true" />

      {/* CTA band */}
      <div className="bs-foot-cta">
        <div className="bs-wrap bs-foot-cta-inner">
          <div>
            <h2>Planning a pour or a fill?</h2>
            <p>Order online or send us your quantity and site location — we reply with today&apos;s price, including delivery.</p>
          </div>
          <div className="bs-foot-cta-actions">
            <Link href="/order" className="bs-btn bs-btn-accent">Order online</Link>
            <Link href="/track" className="bs-btn bs-btn-ghost">Track order · অর্ডার ট্র্যাক</Link>
            {wa && (
              <a href={wa} target="_blank" rel="noopener noreferrer" className="bs-btn bs-btn-wa"><WhatsAppIcon className="h-5 w-5" /> WhatsApp: {waLabel}</a>
            )}
            {biz.phone && (
              <a href={telHref(biz.phone)} className="bs-btn bs-btn-ghost"><PhoneIcon className="h-5 w-5" /> Call {phoneLabel}</a>
            )}
          </div>
        </div>
      </div>

      {/* 4 columns */}
      <div className="bs-wrap bs-foot-grid">
        <div className="bs-foot-brand">
          <p className="bs-foot-name">{biz.displayName}</p>
          <p>{biz.tagline || "Clean river sand and hard, well-graded stone from Bhulaganj — measured by the CFT and delivered by the truckload to your site."}</p>
          <span className="bs-foot-loc">{address}</span>
        </div>

        <nav className="bs-foot-col" aria-label="Footer">
          <h3>Explore</h3>
          <ul>
            <li><Link href="/#products">Materials &amp; prices</Link></li>
            <li><Link href="/#calculator">Load calculator</Link></li>
            <li><Link href="/#how-to-order">How ordering works</Link></li>
            <li><Link href="/order">Place an order</Link></li>
            <li><Link href="/track">Track your order</Link></li>
            <li><Link href="/#contact">Contact</Link></li>
          </ul>
        </nav>

        <div className="bs-foot-col">
          <h3>Materials</h3>
          <ul>
            {products.map((p) => (
              <li key={p.id}>
                <Link href={`/order?product=${p.id}`}><b>{p.name}</b></Link>
                {p.sizes.length > 0 && <span className="block text-[.92rem]">{p.sizes.map((s) => s.label).join(" · ")}</span>}
              </li>
            ))}
          </ul>
        </div>

        <div className="bs-foot-col">
          <h3>Get in touch</h3>
          <ul>
            {biz.phone && (
              <li><b>Phone / WhatsApp</b><br /><a className="bs-foot-tel" href={telHref(biz.phone)}>{phoneLabel}</a></li>
            )}
            {wa && biz.whatsapp && biz.phone && biz.whatsapp !== biz.phone && (
              <li><b>WhatsApp</b><br /><a href={wa} target="_blank" rel="noopener noreferrer">{waLabel}</a></li>
            )}
            {biz.email && <li><b>Email</b><br /><a href={`mailto:${biz.email}`}>{biz.email}</a></li>}
            <li><b>Yard</b><br />{address}</li>
            {biz.businessHours && <li><b>Hours</b><br />{biz.businessHours}</li>}
            <li><a href={mapsHref(address)} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></li>
          </ul>
          {biz.facebookUrl && (
            <a href={biz.facebookUrl} target="_blank" rel="noopener noreferrer" className="bs-fb-link" aria-label="Visit our Facebook Page (opens in a new tab)">
              <FacebookIcon className="h-[18px] w-[18px]" /> Facebook Page ↗
            </a>
          )}
        </div>
      </div>

      <div className="bs-foot-bottom">
        <div className="bs-wrap bs-foot-bottom-inner">
          <span>© {year} <b>{biz.displayName}</b> · Sold by the CFT · Delivered by truck</span>
          <a className="bs-to-top" href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}

export function WhatsAppFloat({ biz }: { biz: PublicBusiness }) {
  if (!biz.whatsappIntl) return null;
  return (
    <a
      href={waLink(biz.whatsappIntl, ORDER_WA_TEXT)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Chat on WhatsApp at ${prettyPhone(biz.whatsapp || biz.phone)}`}
      className="bs-wa-float"
    >
      <WhatsAppIcon className="h-[22px] w-[22px] flex-none" />
      <span>WhatsApp</span>
    </a>
  );
}
