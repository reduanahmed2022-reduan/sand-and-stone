import { SiteFooter, SiteHeader, WhatsAppFloat } from "@/components/site-chrome";
import { loadSiteData } from "@/lib/site-data";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { biz, catalog } = await loadSiteData();
  const products = catalog.map((p) => ({ id: p.id, name: p.name, nameBn: p.nameBn, sizes: p.sizes.map((s) => ({ id: s.id, label: s.label })) }));
  return (
    <>
      <div id="top" />
      <SiteHeader biz={biz} />
      <main>{children}</main>
      <SiteFooter biz={biz} products={products} />
      <WhatsAppFloat biz={biz} />
    </>
  );
}
