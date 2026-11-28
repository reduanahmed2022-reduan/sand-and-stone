# Bhulaganj Stone & Sand — Ordering Website

Production website for a river sand & stone supplier in **Bhulaganj, Sylhet, Bangladesh**:
public site, online ordering, order tracking and a password-protected admin panel.

**Stack:** Next.js 15 (App Router, TypeScript) · Tailwind CSS 4 · Drizzle ORM · PostgreSQL (Supabase / Neon) · zod.
Deploy target: **Vercel (free) + Supabase or Neon (free)**. 👉 Owner's step-by-step guide (Banglish): [DEPLOY_GUIDE.md](./DEPLOY_GUIDE.md)

---

## Features

**Public site** (mobile-first, no images to download → fast)
- Hero, products with a **per-size price list** (size → ৳/CFT, or "Call for price" when empty)
- River Sand grades: Plaster Sand, Selection Sand – 2, 2.1 … 2.7 · Stone: 3/4", 3/4" down, 1/2", 5/10 (all editable in admin)
- CFT calculator (L × W × depth, +5% wastage, approx. truckloads) → "Order X CFT" / "Order N trucks" buttons
- Order by CFT **or by truck**: preset truck sizes (Admin → Settings, default ~200/400/600/700 CFT) or a custom size 50–2000 CFT per truck, 1–50 trucks; total CFT is always recomputed on the server
- How-to-order steps, delivery areas (from settings), contact: call, WhatsApp, Facebook
- Floating WhatsApp button, professional multi-column footer with "strata" band
- SEO: per-page titles/descriptions, Open Graph + generated OG image, JSON-LD LocalBusiness, `sitemap.xml`, `robots.txt`, canonical URLs

**Online order** (`/order`)
- Name, BD mobile (01XXXXXXXXX / +8801… normalised), product, size dropdown, quantity (CFT), address, preferred date, note
- Live **estimated total** when the chosen size has a price (labelled estimated, delivery extra)
- Saved in a DB transaction with a **unit-price snapshot** (later price changes don't alter old orders)
- Confirmation with order number (`BSS-YYMMDD-XXXXX`) + "Send to WhatsApp" pre-filled message
- Spam protection: honeypot, minimum fill time, rate limits (5 orders/hour per IP, 10/day per phone)

**Order tracking** (`/track`) — needs order number **and** phone; returns only status, product, quantity and timeline (no address, phone, full name or notes). Same error for "wrong phone" and "no such order". Rate limited.

**Admin** (`/admin`)
- Login with `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`), scrypt + constant-time comparison, signed httpOnly SameSite=Lax session cookie (12 h), 5 failed attempts → 15 min lock per IP; changing the password logs out all sessions
- Dashboard: orders today / last 7 days (CFT), new orders needing action, by-status counts, latest orders
- Orders: search (name/phone/order no/address), status & date filters, pagination, detail page, status changes with history, internal notes, call / WhatsApp customer buttons
- **Products & prices:** per-product price table (edit all sizes at once), add/rename/describe/show-hide/reorder/delete sizes, add/edit/hide/reorder/delete products. Deleting something with past orders hides it instead. Changes are live immediately.
- Business settings stored in DB: business name, tagline, phone, WhatsApp, Facebook URL, email, address, hours, delivery areas
- CSV export of (filtered) orders — Excel-friendly UTF-8 BOM, formula-injection safe
- Optional email on every new order via **Resend** or **SMTP** (off unless configured; failures never lose an order)

**Security:** zod validation on every input, server-side price/size checks, same-origin check on admin POSTs, security headers (HSTS, X-Frame-Options, nosniff, CSP frame-ancestors, Referrer-Policy), admin `noindex` + `no-store`, IPs stored only as keyed hashes, no secrets in code.

---

## Local development

Requires Node 20+ (tested on Node 24). No database install needed — local mode uses **PGlite** (embedded Postgres, same SQL dialect as production).

```bash
npm install
cp .env.example .env          # set ADMIN_PASSWORD and SESSION_SECRET
npm run db:setup              # migrations + seed (products, sizes, settings)
npm run dev                   # http://localhost:3000  (admin: /admin)
# Local PGlite mode also creates tables + starting catalogue automatically on first request.
# Stop `npm run dev` before running db:setup / db:seed (PGlite allows one process at a time).
```

Production-mode locally: `npm run build && ALLOW_INSECURE_COOKIE=1 npm start`
(`ALLOW_INSECURE_COOKIE` lets the admin cookie work over plain http — never set it in production).

### Switching database
`src/db/index.ts` picks the driver from `DATABASE_URL`:
- `pglite:./.data/pglite` → embedded PGlite (local dev/test)
- `postgres://…` / `postgresql://…` → postgres.js (production: Supabase / Neon), `prepare: false` for poolers

Migrations (`./drizzle`) and the schema (`src/db/schema.ts`) are the same for both. Migrations use `DIRECT_URL` if set, else `DATABASE_URL`.

### Scripts
| Script | What it does |
|---|---|
| `npm run dev` / `build` / `start` | Next.js |
| `npm run vercel-build` | Used by Vercel: env check → migrate → seed → build |
| `npm run check-env` | Check production env vars locally (never prints values) |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Insert default products/sizes/settings (idempotent; never overwrites owner edits) |
| `npm run db:setup` | migrate + seed |
| `npm run db:generate` | Create a new migration after editing `src/db/schema.ts` |
| `npm run hash-password -- "pw"` | Print an `ADMIN_PASSWORD_HASH` value |
| `npm run typecheck` | TypeScript check |
| `npm run test:e2e` | End-to-end test against a running server (`BASE_URL`, `ADMIN_PASSWORD`) — **local/test DB only**, it creates test data |

### Tests
`scripts/e2e-test.mjs` runs 103 checks: public pages & SEO, order validation and spam guards, ordering, tracking privacy, admin auth (redirects, 401s, forged cookie, cross-origin block, lockout), per-size price table and estimated totals with price snapshots, full size/product management (add, rename, reorder, hide, delete/soft-delete, new product), order status/notes/search/filters, CSV export (filters, snapshot, formula-injection), settings and rate limits.

---

## Project layout
```
src/app/(site)/         public pages: home, /order, /track
src/app/admin/          login + (panel): dashboard, orders, products, settings
src/app/api/            orders, track, catalog, admin/* (login, logout, orders, export, products, settings)
src/components/         UI (header/footer, order form, track form, calculator, icons)
src/db/                 schema + connection
src/lib/                auth, validation, orders, catalog, settings, rate-limit, notify, formatting
scripts/                migrate, seed, hash-password, e2e-test
drizzle/                SQL migrations
```

## Environment variables
See [.env.example](./.env.example). Required in production: `DATABASE_URL`, `DIRECT_URL` (recommended), `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`), `SESSION_SECRET` (≥32 chars), `SITE_URL`.
