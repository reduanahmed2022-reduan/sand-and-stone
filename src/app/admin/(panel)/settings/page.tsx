import { getSettings } from "@/lib/settings";
import { Flash, PageHeader } from "@/components/admin-ui";

const FIELDS: { key: string; label: string; help?: string; type?: "textarea"; placeholder?: string }[] = [
  { key: "businessName", label: "Business name", help: "Shown in the header, footer and browser tab. Leave empty until decided.", placeholder: "e.g. Your company name" },
  { key: "tagline", label: "Short description / tagline", help: "One line about your business (footer & search results)." },
  { key: "phone", label: "Phone number (calls)", placeholder: "01XXXXXXXXX" },
  { key: "whatsapp", label: "WhatsApp number", help: "Used for all WhatsApp buttons.", placeholder: "01XXXXXXXXX" },
  { key: "facebookUrl", label: "Facebook page link", placeholder: "https://www.facebook.com/..." },
  { key: "email", label: "Email (optional)" },
  { key: "address", label: "Address / location" },
  { key: "businessHours", label: "Business hours (optional)", placeholder: "e.g. Sat–Thu, 8am–8pm" },
  { key: "truckSizes", label: "Truck sizes (CFT)", help: "Truck loads customers can choose when they order by truck, separated by commas. Also used by the calculator. Customers can also type their own size (50–2000 CFT per truck). Leave empty for the default 200, 400, 600, 700.", placeholder: "200, 400, 600, 700" },
  { key: "deliveryAreas", label: "Delivery areas", type: "textarea", help: "One area per line (or comma separated). Leave empty to hide the list.", placeholder: "Area 1\nArea 2\n…" },
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [s, sp] = await Promise.all([getSettings(), searchParams]);
  return (
    <>
      <PageHeader title="Business settings" />
      <Flash sp={sp} />
      <form method="post" action="/api/admin/settings" className="card max-w-2xl space-y-5 p-5 sm:p-6">
        {FIELDS.map((f) => (
          <div key={f.key}>
            <label className="label" htmlFor={f.key}>{f.label}</label>
            {f.type === "textarea" ? (
              <textarea id={f.key} name={f.key} rows={5} className="input" defaultValue={s[f.key as keyof typeof s]} placeholder={f.placeholder} />
            ) : (
              <input id={f.key} name={f.key} className="input" defaultValue={s[f.key as keyof typeof s]} placeholder={f.placeholder} />
            )}
            {f.help && <p className="mt-1 text-xs text-stone-500">{f.help}</p>}
          </div>
        ))}
        <button className="btn-primary">Save settings</button>
        <p className="text-xs text-stone-500">Changes appear on the website immediately.</p>
      </form>
    </>
  );
}
