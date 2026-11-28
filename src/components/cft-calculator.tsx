"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

type Unit = "ft" | "in";
const TRUCK_SIZES = [
  { label: "Small truck (~200 CFT)", cft: 200 },
  { label: "Medium truck (~400 CFT)", cft: 400 },
  { label: "Large truck (~600 CFT)", cft: 600 },
];

export function CftCalculator() {
  const [length, setLength] = useState("20");
  const [width, setWidth] = useState("10");
  const [depth, setDepth] = useState("6");
  const [depthUnit, setDepthUnit] = useState<Unit>("in");
  const [truck, setTruck] = useState(400);

  const result = useMemo(() => {
    const L = parseFloat(length), W = parseFloat(width), D = parseFloat(depth);
    if (![L, W, D].every((v) => Number.isFinite(v) && v > 0)) return null;
    const depthFt = depthUnit === "in" ? D / 12 : D;
    const exact = L * W * depthFt;
    const withWastage = Math.ceil(exact * 1.05);
    return { exact, withWastage, trucks: withWastage / truck };
  }, [length, width, depth, depthUnit, truck]);

  const num = (v: string, set: (s: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (/^\d*\.?\d*$/.test(e.target.value) && e.target.value.length <= 7) set(e.target.value);
    void v;
  };

  return (
    <div className="card grid gap-0 overflow-hidden lg:grid-cols-5">
      <div className="p-5 sm:p-8 lg:col-span-3">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="calc-l">Length (ft)</label>
            <input id="calc-l" className="input" inputMode="decimal" value={length} onChange={num(length, setLength)} />
          </div>
          <div>
            <label className="label" htmlFor="calc-w">Width (ft)</label>
            <input id="calc-w" className="input" inputMode="decimal" value={width} onChange={num(width, setWidth)} />
          </div>
          <div>
            <label className="label" htmlFor="calc-d">Depth / thickness</label>
            <div className="flex">
              <input id="calc-d" className="input rounded-r-none" inputMode="decimal" value={depth} onChange={num(depth, setDepth)} />
              <select aria-label="Depth unit" className="rounded-r-xl border border-l-0 border-stone-300 bg-stone-50 px-2 text-sm" value={depthUnit} onChange={(e) => setDepthUnit(e.target.value as Unit)}>
                <option value="in">inch</option>
                <option value="ft">ft</option>
              </select>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <label className="label" htmlFor="calc-t">Truck size</label>
          <select id="calc-t" className="input" value={truck} onChange={(e) => setTruck(Number(e.target.value))}>
            {TRUCK_SIZES.map((t) => <option key={t.cft} value={t.cft}>{t.label}</option>)}
          </select>
          <p className="mt-2 text-xs text-stone-500">Truck capacities vary. Confirm the exact load with us when ordering.</p>
        </div>
      </div>
      <div className="flex flex-col justify-center bg-stone-900 p-6 text-white sm:p-8 lg:col-span-2" aria-live="polite">
        {result ? (
          <>
            <p className="text-sm text-stone-400">You need approximately</p>
            <p className="mt-1 text-5xl font-extrabold tracking-tight text-brand-400">{result.withWastage.toLocaleString("en-IN")} <span className="text-2xl text-white">CFT</span></p>
            <p className="mt-2 text-sm text-stone-400">{result.exact.toFixed(1)} CFT + 5% wastage</p>
            <p className="mt-4 rounded-xl bg-white/5 px-4 py-3 text-sm ring-1 ring-white/10">
              ≈ <b className="text-white">{result.trucks < 1 ? "less than 1" : result.trucks.toFixed(1)}</b> truckload{result.trucks > 1 ? "s" : ""}
            </p>
            <Link href={`/order?qty=${result.withWastage}`} className="btn-primary mt-5">Order {result.withWastage.toLocaleString("en-IN")} CFT</Link>
          </>
        ) : (
          <p className="text-stone-400">Enter length, width and depth to calculate.</p>
        )}
      </div>
    </div>
  );
}
