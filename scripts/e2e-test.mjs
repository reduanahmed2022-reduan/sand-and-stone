#!/usr/bin/env node
/**
 * End-to-end test against a running server.
 *   BASE_URL=http://localhost:3000 ADMIN_PASSWORD=... npm run test:e2e
 * Uses a fresh fake client IP per scenario (x-real-ip) so rate limits don't interfere,
 * then explicitly tests the rate limits themselves.
 * NOTE: it creates test orders and edits products/settings — run it against a LOCAL/test database only.
 */
const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");
const PASSWORD = process.env.ADMIN_PASSWORD;
if (!PASSWORD) { console.error("Set ADMIN_PASSWORD"); process.exit(1); }

let passed = 0, failed = 0;
const results = [];
function check(name, cond, extra) {
  if (cond) { passed++; results.push(`  ✓ ${name}`); }
  else { failed++; results.push(`  ✗ ${name}${extra !== undefined ? `  → ${typeof extra === "string" ? extra : JSON.stringify(extra).slice(0, 300)}` : ""}`); }
}
let ipCounter = 1;
const freshIp = () => `10.99.${Math.floor(ipCounter / 250)}.${(ipCounter++ % 250) + 1}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let cookie = "";
async function req(path, { method = "GET", json, form, ip, headers = {}, auth = false } = {}) {
  const h = { "x-real-ip": ip || freshIp(), ...headers };
  let body;
  if (json !== undefined) { h["Content-Type"] = "application/json"; body = JSON.stringify(json); }
  if (form) { h["Content-Type"] = "application/x-www-form-urlencoded"; body = new URLSearchParams(form).toString(); }
  if (auth && cookie) h.Cookie = cookie;
  const res = await fetch(BASE + path, { method, headers: h, body, redirect: "manual" });
  const text = await res.text();
  let data; try { data = JSON.parse(text); } catch { data = null; }
  return { status: res.status, headers: res.headers, text, data, location: res.headers.get("location") || "" };
}
const adminPost = (path, form) => req(path, { method: "POST", form, auth: true });
const loc = (r) => decodeURIComponent((r.location || "").replace(/\+/g, " "));
const catalog = async () => (await req("/api/catalog")).data.products;
const findP = (cat, name) => cat.find((p) => p.name === name);
const orderBody = (extra) => ({
  customerName: "Test Customer", phone: "01712345678", deliveryAddress: "Road 5, Sylhet Sadar, Sylhet",
  quantityCft: 500, startedAt: Date.now() - 10000, website: "", ...extra,
});

async function main() {
  console.log(`E2E against ${BASE}\n`);

  // ---------- Public pages & SEO ----------
  console.log("Public site");
  const home = await req("/");
  check("home 200", home.status === 200, home.status);
  check("home: Bhulaganj spelling", home.text.includes("Bhulaganj"));
  check("home: WhatsApp number 01714-380326", home.text.includes("01714-380326"));
  check("home: wa.me/8801714380326 link", home.text.includes("wa.me/8801714380326"));
  check("home: Facebook link, new tab + noopener", /href="https:\/\/www\.facebook\.com\/share\/1cAFMxz3YY\/"[^>]*target="_blank"[^>]*rel="noopener noreferrer"/.test(home.text));
  check("home: sand grades listed", ["Plaster Sand", "Selection Sand – 2", "Selection Sand – 2.7"].every((s) => home.text.includes(s)));
  check("home: no invented sand grades", !/coarse sand|medium sand|fine sand|filling sand/i.test(home.text));
  check("home: 'Call for price' shown (no prices yet)", home.text.includes("Call for price"));
  check("home: OG + description meta", home.text.includes('property="og:title"') && home.text.includes('name="description"'));
  check("home: LocalBusiness JSON-LD", home.text.includes('"@type":"LocalBusiness"'));
  check("home: 'Order by truck' buttons", home.text.includes("Order by truck") && home.text.includes("mode=truck"));
  check("home: header/hero/footer 'Track order' links", (home.text.match(/href="\/track"/g) || []).length >= 3 && home.text.includes("অর্ডার ট্র্যাক"));
  check("home: truck sizes 200/400/600/700 in calculator", ["~200 CFT truck", "~400 CFT truck", "~600 CFT truck", "~700 CFT truck"].every((t) => home.text.includes(t)));
  check("security headers", home.headers.get("x-frame-options") === "DENY" && home.headers.get("x-content-type-options") === "nosniff" && !home.headers.get("x-powered-by"));
  const robots = await req("/robots.txt");
  check("robots.txt disallows /admin", robots.status === 200 && robots.text.includes("Disallow: /admin"));
  const sm = await req("/sitemap.xml");
  check("sitemap.xml lists /order", sm.status === 200 && sm.text.includes("/order"));
  const og = await req("/opengraph-image");
  check("OG image is PNG", og.status === 200 && (og.headers.get("content-type") || "").includes("image/png"));
  check("/order 200", (await req("/order")).status === 200);
  check("/track 200", (await req("/track")).status === 200);
  check("404 page", (await req("/no-such-page")).status === 404);

  let cat = await catalog();
  const sand = findP(cat, "River Sand"), stone = findP(cat, "Stone");
  check("catalog: River Sand grades in order", JSON.stringify(sand.sizes.map((s) => s.label)) === JSON.stringify(["Plaster Sand", ...["2","2.1","2.2","2.3","2.4","2.5","2.6","2.7"].map((g) => `Selection Sand – ${g}`)]), sand.sizes.map((s) => s.label));
  check("catalog: Stone sizes in order 3/4\", 3/4\" down, 1/2\", 5/10", JSON.stringify(stone.sizes.map((s) => s.label)) === JSON.stringify(['3/4"', '3/4" down', '1/2"', "5/10", "16 mili"]), stone.sizes.map((s) => s.label));
  check("catalog: all prices empty initially", [...sand.sizes, ...stone.sizes].every((s) => s.pricePerCft === null));
  const stone34 = stone.sizes[0], plaster = sand.sizes[0];

  // ---------- Order validation ----------
  console.log("Order validation");
  let r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, phone: "12345" }) });
  check("invalid phone rejected with field error", r.status === 400 && r.data?.fieldErrors?.phone, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id }) });
  check("missing size rejected", r.status === 400 && r.data?.fieldErrors?.sizeId, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: plaster.id }) });
  check("size from other product rejected", r.status === 400 && r.data?.fieldErrors?.sizeId, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, quantityCft: 3 }) });
  check("quantity below minimum rejected", r.status === 400 && r.data?.fieldErrors?.quantityCft, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, preferredDate: "2020-01-01" }) });
  check("past preferred date rejected", r.status === 400 && r.data?.fieldErrors?.preferredDate, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, website: "http://spam" }) });
  check("honeypot blocks bots", r.status === 400, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, startedAt: Date.now() }) });
  check("too-fast submission blocked", r.status === 400, r.data);
  r = await req("/api/orders", { method: "POST", json: "not an object" });
  check("non-object body rejected", r.status === 400);
  r = await fetch(BASE + "/api/orders", { method: "POST", headers: { "Content-Type": "application/json", "x-real-ip": freshIp() }, body: "{bad json" });
  check("malformed JSON rejected", r.status === 400);

  // ---------- Place order (no price) ----------
  console.log("Ordering & tracking");
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, phone: "+880 1712-345678", customerNote: "Gate on east side" }) });
  check("order created (201)", r.status === 201, r.data);
  const o1 = r.data?.order;
  check("order number format BSS-YYMMDD-XXXXX", /^BSS-\d{6}-[A-Z2-9]{5}$/.test(o1?.orderNumber || ""), o1?.orderNumber);
  check("phone normalized to 01712345678", o1?.phone === "01712345678", o1?.phone);
  check("no price → estimatedTotal null", o1?.estimatedTotal === null, o1);

  r = await req("/api/track", { method: "POST", json: { orderNumber: o1.orderNumber.toLowerCase(), phone: "01712345678" } });
  check("track: found (case-insensitive order no)", r.status === 200 && r.data?.order?.status === "new", r.data);
  const tracked = JSON.stringify(r.data || {});
  check("track: no address/full name/phone/notes leaked", !tracked.includes("Road 5") && !tracked.includes("01712345678") && !tracked.includes("Customer\"") && !tracked.includes("Gate on east") && !("internalNotes" in (r.data?.order || {})), r.data);
  r = await req("/api/track", { method: "POST", json: { orderNumber: o1.orderNumber, phone: "01799999999" } });
  check("track: wrong phone → 404 generic", r.status === 404 && /No order found/.test(r.data?.error), r.data);
  r = await req("/api/track", { method: "POST", json: { orderNumber: "BSS-000000-AAAAA", phone: "01712345678" } });
  check("track: unknown order → same 404 message", r.status === 404 && /No order found/.test(r.data?.error));
  r = await req("/api/track", { method: "POST", json: { orderNumber: "hello", phone: "x" } });
  check("track: malformed input → 400", r.status === 400);

  // ---------- Admin auth ----------
  console.log("Admin auth & security");
  r = await req("/admin");
  check("/admin without login → redirect to login", [302, 303, 307, 308].includes(r.status) && r.location.includes("/admin/login"), `${r.status} ${r.location}`);
  r = await req("/admin/orders");
  check("/admin/orders without login → redirect", [302, 303, 307, 308].includes(r.status));
  r = await req("/api/admin/products", { method: "POST", form: { action: "create_product", name: "Hack" } });
  check("admin API without login → 401", r.status === 401);
  r = await req("/api/admin/orders/export");
  check("CSV export without login → redirect", [302, 303, 307].includes(r.status));
  r = await req("/admin", { headers: { Cookie: "bss_admin=eyJ2IjoxLCJleHAiOjk5OTk5OTk5OTl9.forged" } });
  check("forged session cookie rejected", [302, 303, 307].includes(r.status));
  const loginIp = freshIp();
  r = await req("/api/admin/login", { method: "POST", form: { password: "wrong-password" }, ip: loginIp });
  check("wrong password → error", r.status === 303 && loc(r).includes("Wrong password"), loc(r));
  r = await req("/api/admin/login", { method: "POST", form: { password: PASSWORD }, ip: loginIp });
  const setCookie = r.headers.get("set-cookie") || "";
  cookie = setCookie.split(";")[0];
  check("correct password → session cookie", r.status === 303 && cookie.startsWith("bss_admin=") && /httponly/i.test(setCookie) && /samesite=lax/i.test(setCookie), setCookie);
  r = await req("/admin", { auth: true });
  check("dashboard loads after login", r.status === 200 && r.text.includes("Dashboard"), r.status);
  check("admin pages are noindex", (r.headers.get("x-robots-tag") || "").includes("noindex"));
  r = await req("/api/admin/settings", { method: "POST", form: { businessName: "Evil" }, auth: true, headers: { Origin: "https://evil.example" } });
  check("cross-origin admin POST blocked (403)", r.status === 403, r.status);

  // ---------- Per-size price table ----------
  console.log("Prices (per size)");
  r = await adminPost("/api/admin/products", { action: "update_prices", productId: stone.id, [`price_${stone34.id}`]: "160", [`price_${stone.sizes[1].id}`]: "", [`price_${stone.sizes[2].id}`]: "150", [`price_${stone.sizes[3].id}`]: "" });
  check("stone price table saved", r.status === 303 && loc(r).includes("Prices saved"), loc(r));
  r = await adminPost("/api/admin/products", { action: "update_prices", productId: sand.id, [`price_${plaster.id}`]: "৳45", [`price_${sand.sizes[8].id}`]: "70" });
  check("sand price table saved (accepts ৳ symbol)", r.status === 303 && loc(r).includes("Prices saved"), loc(r));
  r = await adminPost("/api/admin/products", { action: "update_prices", productId: sand.id, [`price_${plaster.id}`]: "-5" });
  check("negative price rejected", loc(r).includes("error") || loc(r).includes("at least"), loc(r));
  cat = await catalog();
  const st2 = findP(cat, "Stone"), sd2 = findP(cat, "River Sand");
  check("each size has its own price", st2.sizes[0].pricePerCft === 160 && st2.sizes[1].pricePerCft === null && st2.sizes[2].pricePerCft === 150 && sd2.sizes[0].pricePerCft === 45 && sd2.sizes[8].pricePerCft === 70 && sd2.sizes[1].pricePerCft === null, { st: st2.sizes.map((s) => s.pricePerCft), sd: sd2.sizes.map((s) => s.pricePerCft) });
  const home2 = await req("/");
  check("public site shows ৳160/CFT immediately", home2.text.includes("৳160/CFT") && home2.text.includes("৳45/CFT"));
  check("public site still shows 'Call for price' for unpriced sizes", home2.text.includes("Call for price"));

  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, quantityCft: 500, customerName: "Priced Buyer", phone: "01811111111" }) });
  const o2 = r.data?.order;
  check("priced order: estimated total = 160 × 500 = 80,000", r.status === 201 && o2?.estimatedTotal === 80000, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: sand.sizes[3].id, quantityCft: 200, customerName: "Sand Buyer", phone: "01911111111" }) });
  check("unpriced sand grade order: estimate null", r.status === 201 && r.data?.order?.estimatedTotal === null, r.data);
  r = await adminPost("/api/admin/products", { action: "update_prices", productId: stone.id, [`price_${stone34.id}`]: "170" });
  r = await adminPost("/api/admin/products", { action: "update_prices", productId: stone.id, [`price_${stone.sizes[2].id}`]: "" });
  cat = await catalog();
  check("price cleared → back to call for price", findP(cat, "Stone").sizes[2].pricePerCft === null);

  // ---------- Size / product management ----------
  console.log("Sizes & products management");
  r = await adminPost("/api/admin/products", { action: "create_size", productId: sand.id, label: "Selection Sand – 2.8", description: "new grade" });
  check("add new sand grade", loc(r).includes("added"), loc(r));
  r = await adminPost("/api/admin/products", { action: "create_size", productId: sand.id, label: "Selection Sand – 2.8" });
  check("duplicate size name rejected", loc(r).includes("already exists"), loc(r));
  cat = await catalog();
  let newSize = findP(cat, "River Sand").sizes.find((s) => s.label === "Selection Sand – 2.8");
  check("new grade appears last on public catalog", newSize && findP(cat, "River Sand").sizes.at(-1).id === newSize.id);
  r = await adminPost("/api/admin/products", { action: "update_size", sizeId: newSize.id, label: "Selection Sand – 2.9", description: "renamed", enabled: "on" });
  cat = await catalog();
  check("rename size", findP(cat, "River Sand").sizes.some((s) => s.label === "Selection Sand – 2.9" && s.id === newSize.id), loc(r));
  r = await adminPost("/api/admin/products", { action: "move_size", sizeId: newSize.id, direction: "up" });
  cat = await catalog();
  check("reorder size (move up)", findP(cat, "River Sand").sizes.at(-2).id === newSize.id, findP(cat, "River Sand").sizes.map((s) => s.label));
  r = await adminPost("/api/admin/products", { action: "update_size", sizeId: newSize.id, label: "Selection Sand – 2.9", description: "renamed" }); // no enabled → disable
  cat = await catalog();
  check("disable size hides it from site/order form", !findP(cat, "River Sand").sizes.some((s) => s.id === newSize.id));
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: newSize.id, phone: "01511111111" }) });
  check("cannot order a disabled size", r.status === 400 && r.data?.fieldErrors?.sizeId, r.data);
  r = await adminPost("/api/admin/products", { action: "delete_size", sizeId: newSize.id });
  check("delete unused size → deleted", loc(r).includes("deleted"), loc(r));
  r = await adminPost("/api/admin/products", { action: "delete_size", sizeId: stone34.id });
  check("delete size with past orders → soft-disabled", loc(r).includes("hidden"), loc(r));
  cat = await catalog();
  check("soft-disabled size hidden publicly", !findP(cat, "Stone").sizes.some((s) => s.id === stone34.id));
  r = await adminPost("/api/admin/products", { action: "update_size", sizeId: stone34.id, label: '3/4"', description: "Standard size for RCC — columns, beams, slabs", enabled: "on" });
  cat = await catalog();
  check("re-enable size keeps its price (170)", findP(cat, "Stone").sizes.find((s) => s.id === stone34.id)?.pricePerCft === 170, findP(cat, "Stone").sizes);
  check("stone order preserved after re-enable", findP(cat, "Stone").sizes[0].id === stone34.id);

  r = await adminPost("/api/admin/products", { action: "create_product", name: "Boulder", nameBn: "বোল্ডার", description: "Large stones" });
  check("add new product", loc(r).includes("added"), loc(r));
  cat = await catalog();
  const boulder = findP(cat, "Boulder");
  check("new product visible on public catalog", !!boulder);
  r = await adminPost("/api/admin/products", { action: "create_size", productId: boulder.id, label: "6-8 inch", pricePerCft: "200" });
  cat = await catalog();
  check("new product size with price", findP(cat, "Boulder").sizes[0]?.pricePerCft === 200, findP(cat, "Boulder"));
  check("new product shows on home page immediately", (await req("/")).text.includes("Boulder"));
  r = await adminPost("/api/admin/products", { action: "move_product", productId: boulder.id, direction: "up" });
  cat = await catalog();
  check("reorder products", cat.map((p) => p.name).join(",") === "River Sand,Boulder,Stone", cat.map((p) => p.name));
  r = await adminPost("/api/admin/products", { action: "delete_product", productId: boulder.id });
  cat = await catalog();
  check("delete unused product", loc(r).includes("deleted") && !findP(cat, "Boulder"), loc(r));
  r = await adminPost("/api/admin/products", { action: "delete_product", productId: stone.id });
  check("delete product with orders → hidden instead", loc(r).includes("hidden"), loc(r));
  cat = await catalog();
  check("hidden product removed from site", !findP(cat, "Stone"));
  r = await adminPost("/api/admin/products", { action: "update_product", productId: stone.id, name: "Stone", nameBn: "পাথর", description: "Crushed stone chips in standard sizes for RCC casting, roads and foundations.", enabled: "on" });
  cat = await catalog();
  check("re-enable product", !!findP(cat, "Stone") && findP(cat, "Stone").sizes.length === 5, findP(cat, "Stone"));
  r = await adminPost("/api/admin/products", { action: "create_product", name: "" });
  check("product without name rejected", loc(r).includes("required"), loc(r));

  // ---------- Truck orders ----------
  console.log("Truck orders");
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, orderUnit: "truck", truckSizeCft: 400, truckCount: 2, quantityCft: undefined, customerName: "Truck Buyer", phone: "01722222222" }) });
  const ot = r.data?.order;
  check("truck order: 2 × 400 → 800 CFT computed on server", r.status === 201 && ot?.quantityCft === 800 && ot?.orderUnit === "truck" && ot?.truckSizeCft === 400 && ot?.truckCount === 2, r.data);
  check("truck order: estimate uses per-size price (170 × 800)", ot?.estimatedTotal === 136000, ot);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, orderUnit: "truck", truckSizeCft: 600, truckCount: 1, quantityCft: 99999, customerName: "Tamper Buyer", phone: "01733333333" }) });
  check("truck order: tampered quantityCft ignored (600 × 1 = 600)", r.status === 201 && r.data?.order?.quantityCft === 600, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, orderUnit: "truck", truckSizeCft: 700, truckCount: 1, quantityCft: undefined, customerName: "Seven Buyer", phone: "01744444444" }) });
  check("truck order: 700 CFT preset accepted", r.status === 201 && r.data?.order?.quantityCft === 700, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: plaster.id, orderUnit: "truck", truckSizeCft: 900, truckCount: 2, quantityCft: undefined, customerName: "Custom Truck", phone: "01755555555" }) });
  const oc = r.data?.order;
  check("truck order: custom 900 CFT × 2 = 1800", r.status === 201 && oc?.quantityCft === 1800 && oc?.truckSizeCft === 900, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: plaster.id, orderUnit: "truck", truckSizeCft: 2500, truckCount: 1, quantityCft: undefined, phone: "01766666666" }) });
  check("truck order: custom size above 2000 CFT rejected", r.status === 400 && r.data?.fieldErrors?.truckSizeCft, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: plaster.id, orderUnit: "truck", truckSizeCft: 20, truckCount: 1, quantityCft: undefined, phone: "01766666666" }) });
  check("truck order: custom size below 50 CFT rejected", r.status === 400 && r.data?.fieldErrors?.truckSizeCft, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: plaster.id, orderUnit: "truck", truckSizeCft: 400, truckCount: 51, quantityCft: undefined, phone: "01766666666" }) });
  check("truck order: more than 50 trucks rejected", r.status === 400 && r.data?.fieldErrors?.truckCount, r.data);
  r = await req("/api/orders", { method: "POST", json: orderBody({ productId: sand.id, sizeId: plaster.id, orderUnit: "truck", quantityCft: 500, phone: "01766666666" }) });
  check("truck order: missing truck size/count rejected", r.status === 400 && r.data?.fieldErrors?.truckSizeCft && r.data?.fieldErrors?.truckCount, r.data);
  r = await req("/api/track", { method: "POST", json: { orderNumber: ot.orderNumber, phone: "01722222222" } });
  check("tracking shows truck info", r.status === 200 && r.data?.order?.truckCount === 2 && r.data?.order?.truckSizeCft === 400 && r.data?.order?.quantityCft === 800, r.data);
  r = await req(`/admin/orders?q=01722222222`, { auth: true });
  check("admin list shows truck info", r.text.includes(ot.orderNumber) && r.text.includes("2 truck × 400"), r.status);
  const tid = (r.text.match(/\/admin\/orders\/([0-9a-f-]{36})/) || [])[1];
  r = await req(`/admin/orders/${tid}`, { auth: true });
  check("admin detail shows '2 truck × 400 CFT = 800 CFT'", r.status === 200 && r.text.includes("2 truck × 400 CFT = 800 CFT") && r.text.includes("Truck (truckload)"));
  r = await req("/api/admin/orders/export", { auth: true });
  check("CSV has truck columns", r.text.includes("Truck size (CFT)") && new RegExp(`${ot.orderNumber}[^\\n]*,800,Truck,400,2,`).test(r.text), r.text.split("\n").find((l) => l.includes(ot.orderNumber)));
  r = await req("/order?mode=truck&truck=900&trucks=3");
  check("/order?mode=truck prefills truck mode + custom size", r.status === 200 && r.text.includes("Number of trucks") && r.text.includes('value="900"'));

  // ---------- Orders admin ----------
  console.log("Orders admin");
  const list = await req(`/admin/orders?q=01811111111`, { auth: true });
  check("search by phone finds order", list.status === 200 && list.text.includes(o2.orderNumber) && !list.text.includes(o1.orderNumber));
  const idMatch = list.text.match(/\/admin\/orders\/([0-9a-f-]{36})/);
  check("order detail link present", !!idMatch);
  const oid = idMatch[1];
  r = await req(`/admin/orders/${oid}`, { auth: true });
  check("order detail page shows address & unit price snapshot ৳160", r.status === 200 && r.text.includes("Road 5") && r.text.includes("৳160/CFT"));
  r = await adminPost(`/api/admin/orders/${oid}`, { action: "status", status: "confirmed" });
  check("status → confirmed", loc(r).includes("Status updated"), loc(r));
  r = await adminPost(`/api/admin/orders/${oid}`, { action: "status", status: "dispatched" });
  r = await adminPost(`/api/admin/orders/${oid}`, { action: "status", status: "bogus" });
  check("invalid status rejected", loc(r).includes("Invalid status"), loc(r));
  r = await adminPost(`/api/admin/orders/${oid}`, { action: "notes", internalNotes: "Truck SYL-1234, paid 20,000 advance" });
  check("internal notes saved", loc(r).includes("Notes saved"));
  r = await req("/api/track", { method: "POST", json: { orderNumber: o2.orderNumber, phone: "01811111111" } });
  check("customer tracking shows 'dispatched' with history", r.data?.order?.status === "dispatched" && r.data.order.history.length === 3, r.data);
  check("internal notes never shown to customer", !JSON.stringify(r.data).includes("SYL-1234"));
  r = await req("/admin/orders?status=dispatched", { auth: true });
  check("filter by status", r.text.includes(o2.orderNumber) && !r.text.includes(o1.orderNumber));
  r = await req("/admin", { auth: true });
  check("dashboard stats show orders today", /Orders today/.test(r.text));

  // ---------- CSV ----------
  console.log("CSV export");
  await req("/api/orders", { method: "POST", json: orderBody({ productId: stone.id, sizeId: stone34.id, customerName: "=HYPERLINK(\"http://x\")", phone: "01611111111" }) });
  r = await req("/api/admin/orders/export", { auth: true });
  check("CSV 200 text/csv attachment", r.status === 200 && (r.headers.get("content-type") || "").includes("text/csv") && (r.headers.get("content-disposition") || "").includes("attachment"));
  check("CSV has header + orders", r.text.includes("Order number") && r.text.includes(o1.orderNumber) && r.text.includes(o2.orderNumber));
  check("CSV keeps price snapshot 160 / 80000 after price change", new RegExp(`${o2.orderNumber}[^\\n]*,160,80000,`).test(r.text), r.text.split("\n").find((l) => l.includes(o2.orderNumber)));
  check("CSV formula injection neutralized", r.text.includes("'=HYPERLINK") && !/,=HYPERLINK/.test(r.text));
  r = await req("/api/admin/orders/export?status=dispatched", { auth: true });
  check("CSV respects filters", r.text.includes(o2.orderNumber) && !r.text.includes(o1.orderNumber));

  // ---------- Settings ----------
  console.log("Business settings");
  const baseSettings = { businessName: "", tagline: "River sand & stone supplier from Bhulaganj, Sylhet", phone: "01714380326", whatsapp: "01714380326", email: "", address: "Bhulaganj, Sylhet, Bangladesh", deliveryAreas: "", businessHours: "", facebookUrl: "https://www.facebook.com/share/1cAFMxz3YY/" };
  r = await adminPost("/api/admin/settings", { ...baseSettings, businessName: "Test Traders", deliveryAreas: "Area One\nArea Two" });
  check("settings saved", loc(r).includes("Settings saved"), loc(r));
  r = await req("/");
  check("business name + delivery areas live on site", r.text.includes("Test Traders") && r.text.includes("Area Two"));
  r = await adminPost("/api/admin/settings", { ...baseSettings, truckSizes: "250, 1000" });
  r = await req("/");
  check("truck sizes editable in admin settings", r.text.includes("~1,000 CFT truck") && !r.text.includes("~700 CFT truck"));
  r = await adminPost("/api/admin/settings", { ...baseSettings, truckSizes: "abc" });
  check("invalid truck sizes rejected", loc(r).includes("truckSizes"), loc(r));
  r = await adminPost("/api/admin/settings", { ...baseSettings, whatsapp: "12345" });
  check("invalid WhatsApp number rejected", loc(r).includes("valid Bangladeshi"), loc(r));
  r = await adminPost("/api/admin/settings", { ...baseSettings, facebookUrl: "javascript:alert(1)" });
  check("non-Facebook URL rejected", loc(r).includes("Facebook"), loc(r));
  r = await adminPost("/api/admin/settings", baseSettings);
  r = await req("/");
  check("settings restored (placeholder name shown)", r.text.includes("Stone &amp; Sand Supplier · Bhulaganj") && !r.text.includes("Test Traders"));

  // ---------- Rate limits ----------
  console.log("Rate limits");
  const rip = freshIp();
  const codes = [];
  for (let i = 0; i < 6; i++) {
    const x = await req("/api/orders", { method: "POST", ip: rip, json: orderBody({ productId: sand.id, sizeId: plaster.id, phone: `0171000000${i}`, customerName: `Rate ${i}` }) });
    codes.push(x.status);
  }
  check("6th order from same IP within an hour → 429", codes.slice(0, 5).every((c) => c === 201) && codes[5] === 429, codes);
  const lip = freshIp();
  const lcodes = [];
  for (let i = 0; i < 6; i++) lcodes.push(loc(await req("/api/admin/login", { method: "POST", form: { password: "nope" }, ip: lip })));
  check("login locked after 5 failed attempts", lcodes[5].includes("Too many failed attempts"), lcodes[5]);
  const lr = await req("/api/admin/login", { method: "POST", form: { password: PASSWORD }, ip: lip });
  check("locked IP can't log in even with right password", loc(lr).includes("Too many"), loc(lr));

  // ---------- Logout ----------
  r = await req("/api/admin/logout", { method: "POST", auth: true });
  const cleared = (r.headers.get("set-cookie") || "").includes("bss_admin=;") || /bss_admin=[^;]*;.*(Max-Age=0|Expires=Thu, 01 Jan 1970)/i.test(r.headers.get("set-cookie") || "");
  check("logout clears cookie", r.status === 303 && cleared, r.headers.get("set-cookie"));

  console.log("\n" + results.join("\n"));
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
}

main().catch((e) => { console.error(results.join("\n")); console.error("FATAL", e); process.exit(1); });
