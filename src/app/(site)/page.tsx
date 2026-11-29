import Image from "next/image";
import Link from "next/link";
import { fromPrice, effectivePrice } from "@/lib/catalog";
import { loadSiteData } from "@/lib/site-data";
import { formatTaka } from "@/lib/format";
import { prettyPhone } from "@/lib/phone";
import { waLink } from "@/lib/whatsapp";
import { getSiteUrl } from "@/lib/site";
import { CftCalculator } from "@/components/cft-calculator";
import { mapsHref, ORDER_WA_TEXT, telHref } from "@/components/site-chrome";
import { FacebookIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";

import heroImg from "../../../public/images/hero-stone-pile.webp";
import galleryStoneImg from "../../../public/images/yard-graded-stone.webp";
import gallerySandImg from "../../../public/images/loader.webp";
import galleryTruckImg from "../../../public/images/truck-delivery.webp";
import productSandImg from "../../../public/images/product-sand.webp";
import productStoneImg from "../../../public/images/product-stone.webp";
import sampleStone34a from "../../../public/images/sample-stone-3-4-a.webp";
import sampleStone34b from "../../../public/images/sample-stone-3-4-b.webp";
import sampleStone12 from "../../../public/images/sample-stone-1-2.webp";
import sampleStone16 from "../../../public/images/sample-stone-16mm.webp";
import sampleSand1 from "../../../public/images/sample-sand-1.webp";
import sampleSand2 from "../../../public/images/sample-sand-2.webp";
import sampleSand3 from "../../../public/images/sample-sand-3.webp";

/** Photos for the two starting products (matched by their fixed slug). Products added later in admin show a coloured band instead. */
const PRODUCT_PHOTOS: Record<string, { src: typeof heroImg; alt: string }> = {
  "river-sand": { src: productSandImg, alt: "A handful of river sand from our Bhulaganj yard" },
  stone: { src: productStoneImg, alt: "Stone chips in hand at our Bhulaganj yard" },
};

/**
 * "Our samples" section — real photos from the yard.
 *
 * TO CHANGE A PHOTO'S LABEL: edit `label` below. If `label` exactly matches a size name
 * in Admin → Products (e.g. 'Selection Sand – 2.4'), the "Order this size" button
 * pre-selects that size on the order form; otherwise it just pre-selects the product.
 * `productSlug` is "stone" or "river-sand" (the two starting products).
 *
 * Stone sizes confirmed by the owner (2026-11-28). Sand grades NOT yet confirmed —
 * the three sand photos are labelled plain "River Sand" until he says which grade each is.
 */
const GALLERY = [
  { src: galleryStoneImg, alt: "Graded stone stacked into large piles at a supply yard", caption: "Stone stock" },
  { src: gallerySandImg, alt: "A wheel loader scooping sand into a truck", caption: "Sand stock" },
  { src: galleryTruckImg, alt: "A dump truck unloading crushed stone at a site", caption: "Truck unload" },
];

const SAMPLES: { group: "stone" | "sand"; productSlug: string; label: string; orderSize?: string; src: typeof heroImg; alt: string }[] = [
  { group: "stone", productSlug: "stone", label: '3/4"', src: sampleStone34a, alt: '3/4" stone chips in hand at our Bhulaganj yard' },
  { group: "stone", productSlug: "stone", label: '3/4"', src: sampleStone34b, alt: '3/4" stone chips stockpiled at our Bhulaganj yard' },
  { group: "stone", productSlug: "stone", label: '1/2"', src: sampleStone12, alt: '1/2" stone chips stockpiled at our Bhulaganj yard' },
  { group: "stone", productSlug: "stone", label: "16 mili", src: sampleStone16, alt: "16 mili stone chips in hand at our Bhulaganj yard" },
  { group: "sand", productSlug: "river-sand", label: "Selection Sand 2.6 – 2.7", orderSize: "Selection Sand – 2.6", src: sampleSand1, alt: "Selection sand grade 2.6 to 2.7 in hand at our Bhulaganj yard" },
  { group: "sand", productSlug: "river-sand", label: "Selection Sand 2.5", orderSize: "Selection Sand – 2.5", src: sampleSand2, alt: "Selection sand grade 2.5 in hand at our Bhulaganj yard" },
  { group: "sand", productSlug: "river-sand", label: "Selection Sand 2.2 – 2.3", orderSize: "Selection Sand – 2.2", src: sampleSand3, alt: "Selection sand grade 2.2 to 2.3 in a glass bowl, from our Bhulaganj yard" },
];


export default async function HomePage() {
  const { biz, catalog } = await loadSiteData();
  const orderWa = biz.whatsappIntl ? waLink(biz.whatsappIntl, ORDER_WA_TEXT) : "";
  const waLabel = prettyPhone(biz.whatsapp || biz.phone);
  const address = biz.address || "Bhulaganj, Sylhet, Bangladesh";
  const norm = (x: string) => x.toLowerCase().replace(/[–—-]/g, "-").replace(/\s+/g, " ").trim();
  const sampleHref = (slug: string, label: string) => {
    const p = catalog.find((c) => c.slug === slug);
    if (!p) return "/order";
    const size = p.sizes.find((z) => norm(z.label) === norm(label));
    return size ? `/order?product=${p.id}&size=${size.id}` : `/order?product=${p.id}`;
  };
  const sampleHasSize = (slug: string, label: string) => {
    const p = catalog.find((c) => c.slug === slug);
    return !!p?.sizes.some((z) => norm(z.label) === norm(label));
  };
  const sampleGroups = [
    { key: "stone" as const, title: "Stone", bn: "পাথর" },
    { key: "sand" as const, title: "River Sand", bn: "নদীর বালু" },
  ].filter((g) => SAMPLES.some((x) => x.group === g.key));

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: biz.displayName,
    description: biz.tagline,
    url: getSiteUrl(),
    image: `${getSiteUrl()}/images/hero-stone-pile.webp`,
    telephone: biz.phone ? `+88${biz.phone}` : undefined,
    address: { "@type": "PostalAddress", addressLocality: "Bhulaganj", addressRegion: "Sylhet", addressCountry: "BD" },
    sameAs: biz.facebookUrl ? [biz.facebookUrl] : undefined,
    makesOffer: catalog.map((p) => ({ "@type": "Offer", itemOffered: { "@type": "Product", name: p.name } })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* HERO */}
      <section className="bs-hero" aria-label="Introduction">
        <Image src={heroImg} alt="A large stockpile of graded stone at a supply yard under a blue sky" fill priority sizes="100vw" placeholder="blur" className="bs-hero-img" />
        <div className="bs-wrap bs-hero-content">
          <span className="bs-hero-loc"><MapPinIcon className="h-4 w-4" /> {address}</span>
          <h1>River sand &amp; stone, by the truckload</h1>
          <p>River sand and stone from Bhulaganj — the heart of Bangladesh&apos;s stone country — measured by the CFT. Order online, get today&apos;s price confirmed by phone, and track your delivery.</p>
          <div className="bs-hero-actions">
            <Link href="/order" className="bs-btn bs-btn-accent">Place an order</Link>
            {orderWa && (
              <a href={orderWa} target="_blank" rel="noopener noreferrer" className="bs-btn bs-btn-wa"><WhatsAppIcon className="h-5 w-5" /> WhatsApp: {waLabel}</a>
            )}
            <Link href="/track" className="bs-btn bs-btn-ghost">Track order · অর্ডার ট্র্যাক</Link>
            <a href="#calculator" className="bs-btn bs-btn-ghost">Estimate your load</a>
          </div>
        </div>
      </section>

      {/* FACT STRIP */}
      <div className="bs-facts">
        <div className="bs-wrap">
          <div className="bs-fact"><b>Source</b><span>Bhulaganj, Sylhet</span></div>
          <div className="bs-fact"><b>Sold by</b><span>CFT and full truckload</span></div>
          <div className="bs-fact"><b>Order</b><span>Online, by phone or WhatsApp</span></div>
          <div className="bs-fact"><b>Track</b><span>Every order gets a number</span></div>
        </div>
      </div>

      {/* SAMPLES */}
      <section id="samples" className="bs-section">
        <div className="bs-wrap">
          <div className="bs-sec-head">
            <h2>Our samples · আমাদের মাল</h2>
            <p>Real photos from our yard in Bhulaganj, Sylhet. Pick the size you need and order it directly.</p>
          </div>
          {sampleGroups.map((g) => (
            <div key={g.key} className="bs-samples-group">
              <h3 className="bs-samples-title">{g.title} <small>· {g.bn}</small></h3>
              <ul className="bs-samples">
                {SAMPLES.filter((x) => x.group === g.key).map((x, i) => (
                  <li key={`${g.key}-${i}`} className="bs-sample">
                    <div className="bs-sample-img">
                      <Image src={x.src} alt={x.alt} fill sizes="(max-width: 640px) 50vw, (max-width: 1080px) 33vw, 270px" placeholder="blur" />
                      <span className="bs-sample-badge">{x.label}</span>
                    </div>
                    <Link href={sampleHref(x.productSlug, x.orderSize ?? x.label)} className="bs-sample-order">{sampleHasSize(x.productSlug, x.orderSize ?? x.label) ? "Order this size →" : "Order →"}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section id="products" className="bs-section">
        <div className="bs-wrap">
          <div className="bs-sec-head">
            <h2>What we supply</h2>
            <p>Clean river sand and hard, well-graded stone. Every grade and size has its own price per CFT — tell us the job and we will help you pick the right one.</p>
          </div>
          <div className="bs-products">
            {catalog.map((p, i) => {
              const from = fromPrice(p);
              const photo = PRODUCT_PHOTOS[p.slug];
              return (
                <article key={p.id} className="bs-product">
                  {photo ? (
                    <div className="bs-product-img">
                      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 820px) 100vw, 540px" placeholder="blur" priority={i === 0} />
                    </div>
                  ) : (
                    <div className="bs-product-noimg" aria-hidden="true" />
                  )}
                  <div className="bs-product-body">
                    <h3>{p.name}{p.nameBn && <small>· {p.nameBn}</small>}</h3>
                    {p.description && <p>{p.description}</p>}
                    {p.sizes.length > 0 && (
                      <ul className="bs-spec-list" aria-label={`${p.name} sizes and prices`}>
                        {p.sizes.map((s) => {
                          const price = effectivePrice(p, s);
                          return (
                            <li key={s.id}>
                              <span className="bs-spec-main"><b>{s.label}</b>{s.description && <small>{s.description}</small>}</span>
                              <span className={`bs-spec-price${price == null ? " is-call" : ""}`}>{price != null ? `${formatTaka(price)}/CFT` : "Call for price"}</span>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    {p.sizes.length === 0 && (
                      <p className="text-lg font-bold text-ink">{p.pricePerCft != null ? `${formatTaka(p.pricePerCft)}/CFT` : "Call for price"}</p>
                    )}
                    <div className="bs-product-foot">
                      <span className="bs-price-note">
                        {from != null ? `From ${formatTaka(from)}/CFT` : "Contact for today's price"}
                        <small>{from != null ? "Delivery charge confirmed by phone" : "Rates change with the market — ask for the latest"}</small>
                      </span>
                      <span className="bs-product-actions">
                        <Link href={`/order?product=${p.id}`} className="bs-btn bs-btn-accent bs-btn-small">Order {p.name}</Link>
                        <Link href={`/order?product=${p.id}&mode=truck`} className="bs-btn bs-btn-outline bs-btn-small">Order by truck</Link>
                        {biz.whatsappIntl && (
                          <a href={waLink(biz.whatsappIntl, `Assalamu Alaikum, what is today's price of ${p.name}?`)} target="_blank" rel="noopener noreferrer" className="bs-btn bs-btn-outline bs-btn-small">Ask price</a>
                        )}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="yard" className="bs-section">
        <div className="bs-wrap">
          <div className="bs-sec-head">
            <h2>In bulk, by the truckload</h2>
            <p>Sand and stone are sold loose in bulk, measured in CFT, and delivered by dump truck.</p>
          </div>
          <div className="bs-gallery">
            {GALLERY.map((g) => (
              <figure key={g.caption}>
                <Image src={g.src} alt={g.alt} fill sizes="(max-width: 820px) 100vw, 360px" placeholder="blur" />
                <figcaption>{g.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CALCULATOR */}
      <section id="calculator" className="bs-section">
        <div className="bs-wrap">
          <div className="bs-sec-head">
            <h2>How much do you need?</h2>
            <p>Enter the size of your slab, foundation or filling area and this estimator works out the volume in CFT — the unit sand and stone are sold by — plus roughly how many truckloads that means.</p>
          </div>
          <CftCalculator materials={catalog.map((p) => p.name)} truckSizes={biz.truckSizesCft} />
        </div>
      </section>

      {/* HOW TO ORDER */}
      <section id="how-to-order" className="bs-section">
        <div className="bs-wrap">
          <div className="bs-sec-head">
            <h2>How ordering works</h2>
            <p>Three simple steps — most orders are confirmed with a single phone call or message.</p>
          </div>
          <ol className="bs-steps">
            <li className="bs-step"><span className="bs-num">01</span><h3>Place your order</h3><p>Choose the material, size and quantity in CFT (or use the calculator above) and your delivery address. You get an order number instantly.</p></li>
            <li className="bs-step"><span className="bs-num">02</span><h3>We call to confirm</h3><p>We confirm today&apos;s full price including delivery, the delivery day and payment details with you by phone or WhatsApp.</p></li>
            <li className="bs-step"><span className="bs-num">03</span><h3>Delivery to your site</h3><p>Your load is dispatched. Track its status any time with your order number and phone, and check the material when it arrives.</p></li>
          </ol>
          <div className="bs-steps-actions">
            <Link href="/order" className="bs-btn bs-btn-accent">Start your order</Link>
            <Link href="/track" className="bs-btn bs-btn-outline">Track an existing order</Link>
          </div>
        </div>
      </section>

      {/* CONTACT + DELIVERY */}
      <section id="contact" className="bs-section">
        <div className="bs-wrap">
          <div className="bs-sec-head">
            <h2>Find us</h2>
            <p>Based in Bhulaganj, Sylhet. Call or message us on WhatsApp — we reply with today&apos;s price and delivery details.</p>
          </div>
          <div className="bs-contact-grid">
            <div className="bs-panel">
              <h3>Contact details</h3>
              {biz.hasName && (
                <div className="bs-contact-row"><span className="bs-k">Business name</span><span>{biz.displayName}</span></div>
              )}
              {biz.phone && (
                <div className="bs-contact-row">
                  <span className="bs-k">Phone / WhatsApp</span>
                  <span className="bs-contact-num"><a href={telHref(biz.phone)}>{prettyPhone(biz.phone)}</a></span>
                  <span className="bs-contact-actions">
                    {orderWa && <a href={orderWa} target="_blank" rel="noopener noreferrer" className="bs-btn bs-btn-wa bs-btn-small"><WhatsAppIcon className="h-4 w-4" /> Chat on WhatsApp</a>}
                    <a href={telHref(biz.phone)} className="bs-btn bs-btn-outline bs-btn-small"><PhoneIcon className="h-4 w-4" /> Call now</a>
                  </span>
                </div>
              )}
              {biz.email && (
                <div className="bs-contact-row"><span className="bs-k">Email</span><a href={`mailto:${biz.email}`}>{biz.email}</a></div>
              )}
              <div className="bs-contact-row"><span className="bs-k">Yard address</span><span>{address}</span></div>
              {biz.businessHours && (
                <div className="bs-contact-row"><span className="bs-k">Business hours</span><span>{biz.businessHours}</span></div>
              )}
              <div className="bs-contact-row"><span className="bs-k">On the map</span><a href={mapsHref(address)} target="_blank" rel="noopener noreferrer">Open in Google Maps ↗</a></div>
              {biz.facebookUrl && (
                <div className="bs-contact-row"><span className="bs-k">Facebook</span><a href={biz.facebookUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2"><FacebookIcon className="h-4 w-4" /> Visit our Facebook Page ↗</a></div>
              )}
            </div>
            <div className="bs-panel">
              <h3>Delivery areas</h3>
              {biz.areas.length > 0 ? (
                <>
                  <p className="mt-0 text-[#575046]">We deliver to these areas. Not on the list? Ask us — tell us where your site is.</p>
                  <ul className="bs-areas">{biz.areas.map((a) => <li key={a}>{a}</li>)}</ul>
                </>
              ) : (
                <p className="mt-0 text-[#575046]">We are based in Bhulaganj, Sylhet. Tell us where your site is when you order, and we will confirm whether we can deliver there and what the delivery charge will be.</p>
              )}
              <div className="mt-5 flex flex-wrap gap-2">
                <Link href="/order" className="bs-btn bs-btn-accent bs-btn-small">Order online</Link>
                <Link href="/track" className="bs-btn bs-btn-outline bs-btn-small">Track your order</Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
