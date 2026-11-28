import Link from "next/link";
import { getCatalog, fromPrice, effectivePrice } from "@/lib/catalog";
import { getPublicBusiness } from "@/lib/settings";
import { formatTaka } from "@/lib/format";
import { prettyPhone } from "@/lib/phone";
import { waLink } from "@/lib/whatsapp";
import { getSiteUrl } from "@/lib/site";
import { CftCalculator } from "@/components/cft-calculator";
import {
  ArrowRightIcon, CalculatorIcon, CheckIcon, ClockIcon, FacebookIcon, MapPinIcon, PhoneIcon, ScaleIcon, ShieldIcon, TruckIcon, WhatsAppIcon,
} from "@/components/icons";

export default async function HomePage() {
  const [biz, catalog] = await Promise.all([getPublicBusiness(), getCatalog()]);
  const priceWa = waLink(biz.whatsappIntl, "Assalamu Alaikum, I want to know today's price of sand/stone.");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: biz.displayName,
    description: biz.tagline,
    url: getSiteUrl(),
    telephone: biz.phone ? `+88${biz.phone}` : undefined,
    address: { "@type": "PostalAddress", addressLocality: "Bhulaganj", addressRegion: "Sylhet", addressCountry: "BD" },
    sameAs: biz.facebookUrl ? [biz.facebookUrl] : undefined,
    makesOffer: catalog.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Product", name: p.name } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* HERO */}
      <section className="relative overflow-hidden bg-stone-900 text-white">
        <div aria-hidden className="absolute inset-0 opacity-[0.18]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #fbbf24 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div aria-hidden className="absolute -right-32 -bottom-40 h-[28rem] w-[28rem] rounded-full bg-brand-500/30 blur-3xl" />
        <div className="container-x relative grid gap-10 py-16 sm:py-24 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-brand-200 ring-1 ring-white/15">
              <MapPinIcon className="h-3.5 w-3.5" /> Bhulaganj, Sylhet · ভোলাগঞ্জ, সিলেট
            </p>
            <h1 className="mt-5 text-4xl leading-[1.08] font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
              River sand &amp; stone,<br className="hidden sm:block" /> <span className="text-brand-400">direct from Bhulaganj.</span>
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-300">
              Quality নদীর বালু ও পাথর for homes, buildings and roads. Order online in 2 minutes, get a confirmed price by phone, and track your delivery.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/order" className="btn-primary text-base">Place an order <ArrowRightIcon className="h-4 w-4" /></Link>
              {biz.whatsappIntl && (
                <a href={priceWa} target="_blank" rel="noopener noreferrer" className="btn-wa text-base"><WhatsAppIcon /> Ask today&apos;s price</a>
              )}
            </div>
            <ul className="mt-8 grid max-w-xl grid-cols-1 gap-2 text-sm text-stone-300 sm:grid-cols-3">
              {["Measured in CFT", "Truckload delivery", "Online order tracking"].map((t) => (
                <li key={t} className="flex items-center gap-2"><CheckIcon className="h-4 w-4 text-brand-400" /> {t}</li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 backdrop-blur">
              <p className="text-sm font-semibold text-stone-300">What we supply</p>
              <ul className="mt-4 space-y-3">
                {catalog.map((p) => (
                  <li key={p.id} className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-bold text-white">{p.name} {p.nameBn && <span className="font-normal text-stone-400">· {p.nameBn}</span>}</p>
                    </div>
                    {p.sizes.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {p.sizes.map((s) => <span key={s.id} className="rounded-md bg-brand-500/20 px-2 py-0.5 text-xs font-semibold text-brand-200">{s.label}</span>)}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
              {biz.phone && (
                <a href={`tel:${biz.phone}`} className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-bold text-ink hover:bg-stone-100">
                  <PhoneIcon className="h-4 w-4" /> Call {prettyPhone(biz.phone)}
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="container-x scroll-mt-20 py-20">
        <p className="eyebrow">Products &amp; sizes</p>
        <h2 className="section-title">Sand and stone for every job</h2>
        <p className="mt-3 max-w-2xl text-stone-600">Prices change with the market, so we confirm today&apos;s rate when you order. Sold by the CFT (cubic foot).</p>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {catalog.map((p) => {
            const from = fromPrice(p);
            return (
              <article key={p.id} className="card flex flex-col p-6 sm:p-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-2xl font-extrabold text-ink">{p.name}</h3>
                    {p.nameBn && <p className="text-stone-500">{p.nameBn}</p>}
                  </div>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ring-1 ${from != null ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-brand-50 text-brand-700 ring-brand-200"}`}>
                    {from != null ? `from ${formatTaka(from)}/CFT` : "Call for today's price"}
                  </span>
                </div>
                <p className="mt-4 text-stone-600">{p.description}</p>
                {p.sizes.length > 0 && (
                  <ul className="mt-6 divide-y divide-stone-100 rounded-xl border border-stone-200">
                    {p.sizes.map((s) => {
                      const price = effectivePrice(p, s);
                      return (
                        <li key={s.id} className="flex items-center justify-between gap-4 px-4 py-3">
                          <div className="min-w-0">
                            <p className="font-bold text-ink">{s.label}</p>
                            {s.description && <p className="text-sm text-stone-500">{s.description}</p>}
                          </div>
                          <p className="shrink-0 text-sm font-semibold text-stone-700">{price != null ? `${formatTaka(price)}/CFT` : "Call for price"}</p>
                        </li>
                      );
                    })}
                  </ul>
                )}
                {p.sizes.length === 0 && p.pricePerCft != null && (
                  <p className="mt-6 text-lg font-bold text-ink">{formatTaka(p.pricePerCft)} <span className="text-sm font-medium text-stone-500">per CFT</span></p>
                )}
                <div className="mt-auto flex flex-wrap gap-3 pt-6">
                  <Link href={`/order?product=${p.id}`} className="btn-dark">Order {p.name}</Link>
                  {biz.whatsappIntl && (
                    <a href={waLink(biz.whatsappIntl, `Assalamu Alaikum, what is today's price of ${p.name}?`)} target="_blank" rel="noopener noreferrer" className="btn-outline">
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Ask price
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* WHY US */}
      <section className="border-y border-stone-200 bg-white py-20">
        <div className="container-x">
          <p className="eyebrow">Why order from us</p>
          <h2 className="section-title">Straightforward, honest supply</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: MapPinIcon, t: "From the source", d: "Based in Bhulaganj, Sylhet — one of Bangladesh's best-known stone areas." },
              { icon: ScaleIcon, t: "Fair measurement", d: "Everything is measured and billed in CFT, so you know exactly what you get." },
              { icon: TruckIcon, t: "Truckload delivery", d: "We arrange delivery to your site. Tell us your address when ordering." },
              { icon: ShieldIcon, t: "Clear confirmation", d: "Every order gets a number. We call to confirm the price before dispatch." },
            ].map(({ icon: Icon, t, d }) => (
              <div key={t} className="rounded-2xl bg-stone-50 p-6 ring-1 ring-stone-200">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-100 text-brand-700"><Icon className="h-6 w-6" /></span>
                <h3 className="mt-4 font-bold text-ink">{t}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CALCULATOR */}
      <section id="calculator" className="container-x scroll-mt-20 py-20">
        <p className="eyebrow inline-flex items-center gap-1.5"><CalculatorIcon className="h-4 w-4" /> CFT calculator</p>
        <h2 className="section-title">How much do you need?</h2>
        <p className="mt-3 max-w-2xl text-stone-600">Enter the area and thickness. We add 5% for wastage and estimate the number of truckloads.</p>
        <div className="mt-10"><CftCalculator /></div>
      </section>

      {/* HOW TO ORDER */}
      <section id="how-to-order" className="scroll-mt-20 bg-stone-900 py-20 text-white">
        <div className="container-x">
          <p className="eyebrow text-brand-400">How to order · কিভাবে অর্ডার করবেন</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Three simple steps</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { t: "Place your order", d: "Fill the online form with product, size, quantity (CFT) and delivery address. You get an order number instantly." },
              { t: "We call to confirm", d: "We confirm today's price, delivery date and payment details with you by phone or WhatsApp." },
              { t: "Delivery to your site", d: "Your load is dispatched. Track the status any time with your order number and phone." },
            ].map((s, i) => (
              <li key={s.t} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-500 text-lg font-extrabold">{i + 1}</span>
                <h3 className="mt-4 text-lg font-bold">{s.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-300">{s.d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link href="/order" className="btn-primary">Start your order <ArrowRightIcon className="h-4 w-4" /></Link>
            <Link href="/track" className="btn bg-white/10 text-white ring-1 ring-white/20 hover:bg-white/15">Track an existing order</Link>
          </div>
        </div>
      </section>

      {/* DELIVERY + CONTACT */}
      <section id="contact" className="container-x scroll-mt-20 py-20">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <p className="eyebrow">Delivery areas</p>
            <h2 className="section-title">Where we deliver</h2>
            {biz.areas.length > 0 ? (
              <ul className="mt-6 flex flex-wrap gap-2">
                {biz.areas.map((a) => <li key={a} className="rounded-full bg-white px-4 py-2 text-sm font-medium text-stone-700 ring-1 ring-stone-200">{a}</li>)}
              </ul>
            ) : (
              <p className="mt-4 text-stone-600">Call or WhatsApp us with your location and we&apos;ll confirm delivery and transport cost.</p>
            )}
            <div className="mt-8 flex items-start gap-3 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
              <MapPinIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              <div>
                <p className="font-bold text-ink">Our location</p>
                <p className="text-stone-600">{biz.address}</p>
              </div>
            </div>
            {biz.businessHours && (
              <div className="mt-3 flex items-start gap-3 rounded-2xl bg-white p-5 ring-1 ring-stone-200">
                <ClockIcon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                <div><p className="font-bold text-ink">Business hours</p><p className="text-stone-600">{biz.businessHours}</p></div>
              </div>
            )}
          </div>
          <div className="card p-6 sm:p-8">
            <p className="eyebrow">Contact</p>
            <h2 className="mt-2 text-2xl font-extrabold text-ink">Talk to us directly</h2>
            <p className="mt-2 text-stone-600">For today&apos;s price, bulk orders or delivery questions.</p>
            <div className="mt-6 grid gap-3">
              {biz.phone && (
                <a href={`tel:${biz.phone}`} className="btn-dark w-full text-base"><PhoneIcon /> Call {prettyPhone(biz.phone)}</a>
              )}
              {biz.whatsappIntl && (
                <a href={priceWa} target="_blank" rel="noopener noreferrer" className="btn-wa w-full text-base"><WhatsAppIcon /> WhatsApp us</a>
              )}
              {biz.facebookUrl && (
                <a href={biz.facebookUrl} target="_blank" rel="noopener noreferrer" className="btn-outline w-full text-base"><FacebookIcon className="h-5 w-5 text-[#1877F2]" /> Facebook page</a>
              )}
              <Link href="/order" className="btn-primary w-full text-base">Order online</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
