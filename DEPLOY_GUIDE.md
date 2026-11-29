# Website Live Korar Guide (DEPLOY_GUIDE)

Ei guide e step by step bola ache kivabe apnar **Bhulaganj Stone & Sand** website ta internet e live korben.
Shob kichu **free** te shuru kora jay. Shudhu nijer **.com domain** kinle protibochor alada khoroch lagbe (optional).

> **Mone rakhben:** Password, database link — egula karo sathe chat/Facebook e share korben na.

---

## Ki ki lagbe

| Jinish | Keno | Khoroch |
|---|---|---|
| **GitHub** account | Website er code rakhar jayga | Free |
| **Supabase** (ba **Neon**) account | Order, product, price — shob data rakhar database | Free |
| **Vercel** account | Website ta internet e chalanor jayga | Free |
| Domain (jemon `yourname.com`) | Nijer address | Optional, protibochor khoroch |

Shob account **Google diye sign up** korte parben — sohoj.

---

## Step 1 — Database banano (Supabase)

1. **https://supabase.com** e jan → **Start your project** → Google diye sign up.
2. **New project** e click korun:
   - Name: `bhulaganj-stone-sand`
   - **Database Password:** ekta strong password din, ar **kothao likhe rakhun** (porer step e lagbe).
   - Region: **Singapore** (Bangladesh er kache, tai fast).
3. Project toiri hote 1–2 minute lagbe.
4. Upore **Connect** button e click korun → **ORMs/Connection string** section e jan. Duita link copy korben:
   - **Transaction pooler** (port **6543**) → eta hobe `DATABASE_URL`
   - **Session pooler** (port **5432**) → eta hobe `DIRECT_URL`
5. Link e `[YOUR-PASSWORD]` lekha thakle sekhane apnar database password boshan.

> **Neon use korle:** https://neon.tech → project banan (Region: Singapore) → **Pooled connection** link = `DATABASE_URL`, **Direct connection** link = `DIRECT_URL`.

---

## Step 2 — Code GitHub e rakha

1. **https://github.com** e account khulun.
2. **New repository** → name `bhulaganj-stone-sand` → **Private** select korun → Create.
3. Project folder er shob file upload korun (**`.env` file ar `node_modules`, `.data`, `.next` folder upload korben NA**).
   - Computer e Git thakle: `git init && git add . && git commit -m "first" && git push` (repository page e command dewa thake).

> Eta kothin lagle Muse ke bolun — Muse apnar hoye ei kaj ta kore dite pare, jodi apni secure vabe access den.

---

## Step 3 — Vercel e website deploy

1. **https://vercel.com** e jan → **Sign up** → **Continue with GitHub**.
2. **Add New… → Project** → apnar `bhulaganj-stone-sand` repository **Import** korun.
3. **Environment Variables** section e niche dewa gula ek ek kore add korun:

| Name | Value |
|---|---|
| `DATABASE_URL` | Step 1 er **Transaction pooler** link (port 6543) |
| `DIRECT_URL` | Step 1 er **Session pooler** link (port 5432) |
| `ADMIN_PASSWORD` | Admin panel er password — kompokkhe 12 ta okkhor, kothin password din |
| `SESSION_SECRET` | 64 ta random okkhor/number (niche dekhun kivabe banaben) |
| `SITE_URL` | Apnar website er link, jemon `https://bhulaganj-stone-sand.vercel.app` (pore domain kinle seta din) |

   **SESSION_SECRET banano:** Muse ke bolun ekta banie dite, ba computer e Node thakle ei command chalan:
   `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` — je lekha ashbe seta copy kore boshan.

4. **Deploy** button e click korun. 2–3 minute por website live hoye jabe! 🎉
   - Deploy er somoy database table ar product (River Sand, Stone, shob size) **automatic** toiri hoye jay.
5. Vercel apnake ekta link dibe, jemon `https://bhulaganj-stone-sand.vercel.app`. `SITE_URL` e eta na diye thakle, Settings → Environment Variables e update kore **Redeploy** korun.

---

## Step 4 — Admin panel e login ar setup

1. Browser e jan: `https://apnar-site-link/admin`
2. `ADMIN_PASSWORD` diye login korun.
3. **Business settings** e:
   - **Business name** din (ekhon placeholder dekhacche)
   - Phone, WhatsApp (01714-380326 already dewa ache), Facebook link (already dewa ache)
   - **Delivery areas** — kon kon jayga te deliver koren, protita alada line e
   - Business hours (optional)
4. **Products & prices** e:
   - Protita sand grade ar stone size er **price per CFT** boshan → **Save all prices**
   - Price khali rakhle website e "**Call for price**" dekhabe
   - Notun size/grade add, nam change, upor-niche shoranor, hide/delete — shob ekhanei
5. Ekta **test order** dien `/order` page theke, tarpor admin e giye dekhen order eseche kina. Test order ta pore **Cancelled** kore din.

**Protidin er kaj:**
- Notun order → **Orders** e dekhben (status: New) → customer ke call/WhatsApp korun → status **Confirmed** → truck pathale **Dispatched** → pouchale **Delivered**.
- Customer `/track` page e order number + phone diye status dekhte parbe.
- Hisab er jonno **Export CSV** — Excel e khule.

---

## Step 5 (Optional) — Nijer .com domain

1. Domain kinun: **Namecheap**, **Porkbun**, ba Bangladeshi provider (`.com.bd` er jonno BTCL/reseller). Vercel theke-o kena jay.
2. Vercel → apnar project → **Settings → Domains** → domain likhe **Add**.
3. Vercel je **DNS record** (A / CNAME) dibe, segula domain provider er DNS settings e boshan.
4. 10 minute – kichu ghonta por domain kaj korbe (HTTPS automatic).
5. `SITE_URL` notun domain e update kore **Redeploy** korun.

---

## Optional — Notun order ashle email pawa

Vercel → Settings → Environment Variables e add korun, tarpor Redeploy:
- `NOTIFY_EMAIL_TO` = apnar email
- **Resend** (https://resend.com, free): `RESEND_API_KEY` = Resend er API key, `NOTIFY_EMAIL_FROM` = Resend e verify kora sender
- **Ba Gmail/SMTP:** `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, `SMTP_USER` = Gmail, `SMTP_PASS` = Gmail **App Password**, `NOTIFY_EMAIL_FROM` = same Gmail

Email kaj na korleo order kokhono harabe na — admin panel e shob somoy thakbe.

---

## Somossa hole

| Somossa | Somadhan |
|---|---|
| Deploy fail, "✗ ERROR: ..." / "Deploy stopped" | Build log e je line ta `✗ ERROR` dekhabe, oita bole dey kon setting vul/missing. Thik kore **Redeploy** korun |
| Deploy fail, "DATABASE_URL is not set" | Environment Variables e `DATABASE_URL` thik moto dewa ache kina dekhun |
| Deploy fail, database connect hocche na | Link e `[YOUR-PASSWORD]` er jaygay asol password boshiyechen kina; `DIRECT_URL` e **Session pooler** (5432) link dien |
| Website e "server problem" | `SESSION_SECRET` 32+ okkhor kina dekhun |
| Database connect hocche na, link e `db.xxxx.supabase.co` | Oi "Direct connection" Vercel e kaj kore na. Supabase → Connect → **Transaction pooler** (…pooler.supabase.com:6543) link din |
| Admin e login hoy na | `ADMIN_PASSWORD` thik ache kina; 5 bar vul dile 15 minute opekkha korun |
| Password bodlate chan | Vercel e `ADMIN_PASSWORD` change → Redeploy (shob purono login automatic logout hobe) |
| Price/setting change website e dekhacche na | Page refresh korun — change shathe shathe live hoy, rebuild lage na |

**Truck size bodlate:** Admin → Settings → **Truck sizes (CFT)** e likhun, jemon `200, 400, 600, 700`. Customer chaile "Other size" e nijer truck er CFT (50–2000) likhte pare.

**Free plan limit:** Supabase free project 1 shoptaho kono activity na thakle "pause" hote pare — dashboard e giye **Restore** dilei chalu hoy. Niyomito order ashle eta hoy na. Business boro hole paid plan nite paren.

**Page load hoy na / ghurte thake:** Database e connect na hole website ekhon 8 second por default info diye page dekhay (hang kore na). Tokhon Supabase project pause hoyeche kina ar Vercel e `DATABASE_URL` (port 6543) thik ache kina dekhun. `DB_POOL_MAX` set korar dorkar nei (default 5).
