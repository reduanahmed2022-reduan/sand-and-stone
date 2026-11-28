import { getCatalog } from "@/lib/catalog";
import { formatTaka } from "@/lib/format";
import { Flash, PageHeader } from "@/components/admin-ui";
import { ConfirmButton } from "@/components/confirm-button";

const A = "/api/admin/products";

function MoveButtons({ name, id, first, last }: { name: "productId" | "sizeId"; id: string; first: boolean; last: boolean }) {
  const action = name === "productId" ? "move_product" : "move_size";
  return (
    <div className="flex gap-1">
      {(["up", "down"] as const).map((dir) => (
        <form key={dir} method="post" action={A}>
          <input type="hidden" name="action" value={action} />
          <input type="hidden" name={name} value={id} />
          <input type="hidden" name="direction" value={dir} />
          <button disabled={dir === "up" ? first : last} aria-label={`Move ${dir}`} className="grid h-8 w-8 place-items-center rounded-lg border border-stone-300 bg-white text-stone-600 hover:bg-stone-50 disabled:opacity-30">
            {dir === "up" ? "↑" : "↓"}
          </button>
        </form>
      ))}
    </div>
  );
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [catalog, sp] = await Promise.all([getCatalog({ includeDisabled: true }), searchParams]);
  return (
    <>
      <PageHeader title="Products, sizes & prices" />
      <Flash sp={sp} />
      <p className="mb-6 max-w-3xl text-sm text-stone-600">
        Every size/grade has its <b>own price per CFT</b>. Type a price to show it on the website, or leave it empty to show <b>&quot;Call for price&quot;</b>.
        Changes go live immediately. Items with past orders are hidden (disabled) instead of deleted, so order history stays correct.
      </p>

      <div className="space-y-6">
        {catalog.map((p, pi) => (
          <section key={p.id} id={`p-${p.id}`} className={`card scroll-mt-28 overflow-hidden ${p.enabled ? "" : "opacity-75"}`}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50 px-5 py-3">
              <h2 className="text-lg font-extrabold text-ink">
                {p.name} {!p.enabled && <span className="ml-2 rounded-full bg-stone-200 px-2 py-0.5 text-xs font-semibold text-stone-600">Hidden</span>}
              </h2>
              <MoveButtons name="productId" id={p.id} first={pi === 0} last={pi === catalog.length - 1} />
            </div>

            <form method="post" action={A} className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <input type="hidden" name="action" value="update_product" />
              <input type="hidden" name="productId" value={p.id} />
              <div><label className="label">Name</label><input name="name" defaultValue={p.name} required maxLength={60} className="input" /></div>
              <div><label className="label">Bangla name</label><input name="nameBn" defaultValue={p.nameBn ?? ""} maxLength={60} className="input" /></div>
              {p.sizes.length === 0 ? (
                <div><label className="label">Price per CFT (৳)</label><input name="pricePerCft" inputMode="numeric" defaultValue={p.pricePerCft ?? ""} placeholder="Empty = call for price" className="input" /></div>
              ) : (
                <div className="text-xs text-stone-500 sm:pt-7">Prices are set per size in the price table below.</div>
              )}
              <div className="flex items-end"><label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" name="enabled" defaultChecked={p.enabled} className="h-4 w-4 accent-brand-600" /> Show on website</label></div>
              <div className="sm:col-span-2 lg:col-span-4"><label className="label">Description</label><input name="description" defaultValue={p.description} maxLength={300} className="input" /></div>
              <div className="flex flex-wrap gap-2 sm:col-span-2 lg:col-span-4">
                <button className="btn-dark btn-sm">Save product</button>
              </div>
            </form>

            {p.sizes.length > 0 && (
              <form method="post" action={A} className="border-t border-stone-200 px-5 py-4">
                <input type="hidden" name="action" value="update_prices" />
                <input type="hidden" name="productId" value={p.id} />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-bold text-ink">Price table — {p.name} (৳ per CFT)</h3>
                  <button className="btn-primary btn-sm">Save all prices</button>
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-stone-200">
                  <table className="w-full text-sm">
                    <thead className="bg-stone-50 text-left text-xs uppercase tracking-wide text-stone-500">
                      <tr><th className="px-3 py-2">Size / grade</th><th className="px-3 py-2">Website shows</th><th className="w-40 px-3 py-2">New price (৳/CFT)</th></tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {p.sizes.map((s) => (
                        <tr key={s.id} className={s.enabled ? "" : "text-stone-400"}>
                          <td className="px-3 py-2 font-semibold">{s.label}{!s.enabled && <span className="ml-2 text-xs font-normal">(hidden)</span>}</td>
                          <td className="px-3 py-2">{s.pricePerCft != null ? <span className="font-semibold text-emerald-700">{formatTaka(s.pricePerCft)}/CFT</span> : <span className="text-amber-700">Call for price</span>}</td>
                          <td className="px-3 py-1.5"><input name={`price_${s.id}`} aria-label={`Price for ${s.label}`} inputMode="numeric" defaultValue={s.pricePerCft ?? ""} placeholder="empty = call" className="input py-1.5" /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-stone-500">Clear a box to switch that size back to &quot;Call for price&quot;.</p>
              </form>
            )}

            <div className="border-t border-stone-200 px-5 py-4">
              <h3 className="text-sm font-bold text-ink">Manage sizes / grades {p.sizes.length === 0 && <span className="font-normal text-stone-500">— none (customers order the product directly)</span>}</h3>
              <ul className="mt-3 space-y-3">
                {p.sizes.map((s, si) => (
                  <li key={s.id} className={`rounded-xl border border-stone-200 p-3 ${s.enabled ? "bg-white" : "bg-stone-50"}`}>
                    <div className="flex flex-wrap items-start gap-3">
                      <MoveButtons name="sizeId" id={s.id} first={si === 0} last={si === p.sizes.length - 1} />
                      <form method="post" action={A} className="grid flex-1 gap-2 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                        <input type="hidden" name="action" value="update_size" />
                        <input type="hidden" name="sizeId" value={s.id} />
                        <div className="lg:col-span-2"><label className="label text-xs">Size name</label><input name="label" defaultValue={s.label} required maxLength={40} className="input" /></div>
                        <div className="lg:col-span-6"><label className="label text-xs">Use / description</label><input name="description" defaultValue={s.description ?? ""} maxLength={200} className="input" /></div>
                        <div className="lg:col-span-2"><label className="flex items-center gap-2 py-2.5 text-sm"><input type="checkbox" name="enabled" defaultChecked={s.enabled} className="h-4 w-4 accent-brand-600" /> Show</label></div>
                        <div className="lg:col-span-2"><button className="btn-dark btn-sm w-full">Save</button></div>
                      </form>
                      <form method="post" action={A}>
                        <input type="hidden" name="action" value="delete_size" />
                        <input type="hidden" name="sizeId" value={s.id} />
                        <ConfirmButton message={`Delete size "${s.label}"? If it has past orders it will be hidden instead.`} className="btn-sm btn border border-red-200 bg-white text-red-600 hover:bg-red-50">Delete</ConfirmButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>

              <form method="post" action={A} className="mt-4 grid gap-2 rounded-xl border border-dashed border-stone-300 p-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
                <input type="hidden" name="action" value="create_size" />
                <input type="hidden" name="productId" value={p.id} />
                <div className="lg:col-span-2"><label className="label text-xs">New size</label><input name="label" required maxLength={40} placeholder={'e.g. 1"'} className="input" /></div>
                <div className="lg:col-span-5"><label className="label text-xs">Use / description</label><input name="description" maxLength={200} className="input" /></div>
                <div className="lg:col-span-3"><label className="label text-xs">৳ per CFT (optional)</label><input name="pricePerCft" inputMode="numeric" className="input" /></div>
                <div className="lg:col-span-2"><button className="btn-primary btn-sm w-full">+ Add size</button></div>
              </form>
            </div>

            <div className="flex justify-end border-t border-stone-200 bg-stone-50 px-5 py-3">
              <form method="post" action={A}>
                <input type="hidden" name="action" value="delete_product" />
                <input type="hidden" name="productId" value={p.id} />
                <ConfirmButton message={`Delete product "${p.name}" and its sizes? If it has past orders it will be hidden instead.`} className="text-sm font-medium text-red-600 hover:underline">Delete product</ConfirmButton>
              </form>
            </div>
          </section>
        ))}
      </div>

      <section className="card mt-8 p-5">
        <h2 className="text-lg font-extrabold text-ink">Add a new product</h2>
        <form method="post" action={A} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="action" value="create_product" />
          <div><label className="label">Name *</label><input name="name" required maxLength={60} placeholder="e.g. Boulder" className="input" /></div>
          <div><label className="label">Bangla name</label><input name="nameBn" maxLength={60} className="input" /></div>
          <div><label className="label">Price per CFT (৳)</label><input name="pricePerCft" inputMode="numeric" placeholder="Empty = call for price" className="input" /></div>
          <div className="sm:col-span-2 lg:col-span-4"><label className="label">Description</label><input name="description" maxLength={300} className="input" /></div>
          <div><button className="btn-primary btn-sm">+ Add product</button></div>
        </form>
        <p className="mt-2 text-xs text-stone-500">After adding, you can add sizes/grades to it above.</p>
      </section>
    </>
  );
}
