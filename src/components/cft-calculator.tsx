"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

type Unit = "ft" | "in";
import { DEFAULT_TRUCK_SIZES, parseTruckSizes, truckSizeLabel } from "@/lib/trucks";
const WASTAGE = [0, 5, 10, 15];

export function CftCalculator({ materials = [], truckSizes = parseTruckSizes(DEFAULT_TRUCK_SIZES) }: { materials?: string[]; truckSizes?: number[] }) {
  const [length, setLength] = useState("20");
  const [width, setWidth] = useState("10");
  const [depth, setDepth] = useState("6");
  const [depthUnit, setDepthUnit] = useState<Unit>("in");
  const [truck, setTruck] = useState(truckSizes.includes(400) ? 400 : (truckSizes[0] ?? 400));
  const [waste, setWaste] = useState(5);
  const [material, setMaterial] = useState(materials[0] ?? "");

  const result = useMemo(() => {
    const L = parseFloat(length), W = parseFloat(width), D = parseFloat(depth);
    if (![L, W, D].every((v) => Number.isFinite(v) && v > 0)) return null;
    const depthFt = depthUnit === "in" ? D / 12 : D;
    const exact = L * W * depthFt;
    const withWastage = Math.ceil(exact * (1 + waste / 100));
    return { exact, withWastage, trucks: withWastage / truck };
  }, [length, width, depth, depthUnit, truck, waste]);

  const num = (set: (s: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (/^\d*\.?\d*$/.test(e.target.value) && e.target.value.length <= 7) set(e.target.value);
  };

  return (
    <div className="bs-calc">
      <div className="bs-calc-form">
        <h3>Load calculator</h3>
        <div className="bs-field-grid">
          <label className="bs-field"><span>Length (feet)</span>
            <input id="calc-l" inputMode="decimal" value={length} onChange={num(setLength)} />
          </label>
          <label className="bs-field"><span>Width (feet)</span>
            <input id="calc-w" inputMode="decimal" value={width} onChange={num(setWidth)} />
          </label>
          <div className="bs-field">
            <label htmlFor="calc-d" className="mb-[5px] block">Depth / thickness</label>
            <div className="flex">
              <input id="calc-d" className="rounded-r-none!" inputMode="decimal" value={depth} onChange={num(setDepth)} />
              <select aria-label="Depth unit" className="w-auto! rounded-l-none! border-l-0!" value={depthUnit} onChange={(e) => setDepthUnit(e.target.value as Unit)}>
                <option value="in">inch</option>
                <option value="ft">ft</option>
              </select>
            </div>
          </div>
          {materials.length > 0 && (
            <label className="bs-field"><span>Material</span>
              <select value={material} onChange={(e) => setMaterial(e.target.value)}>
                {materials.map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
          )}
          <label className="bs-field"><span>Truck size</span>
            <select id="calc-t" value={truck} onChange={(e) => setTruck(Number(e.target.value))}>
              {truckSizes.map((t) => <option key={t} value={t}>{truckSizeLabel(t)}</option>)}
            </select>
          </label>
          <label className="bs-field"><span>Extra for wastage &amp; settling</span>
            <select value={waste} onChange={(e) => setWaste(Number(e.target.value))}>
              {WASTAGE.map((w) => <option key={w} value={w}>{w === 0 ? "None" : `${w}%`}</option>)}
            </select>
          </label>
        </div>
      </div>
      <div className="bs-calc-result" aria-live="polite">
        <h3>You need about</h3>
        {result ? (
          <>
            <div className="bs-big-number">{result.withWastage.toLocaleString("en-IN")} <small>CFT</small></div>
            <dl>
              {material && (<><dt>Material</dt><dd>{material}</dd></>)}
              <dt>Exact volume</dt><dd>{result.exact.toFixed(1)} CFT</dd>
              <dt>Wastage added</dt><dd>{waste}%</dd>
              <dt>Truckloads</dt><dd>≈ {result.trucks < 1 ? "less than 1" : result.trucks.toFixed(1)} load{result.trucks > 1 ? "s" : ""}</dd>
            </dl>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`/order?qty=${result.withWastage}`} className="bs-btn bs-btn-accent">Order {result.withWastage.toLocaleString("en-IN")} CFT</Link>
              {(() => { const n = Math.min(50, Math.max(1, Math.ceil(result.trucks))); return (
                <Link href={`/order?mode=truck&truck=${truck}&trucks=${n}`} className="bs-btn bs-btn-ghost" data-testid="calc-order-truck">Order {n} truck{n > 1 ? "s" : ""} (~{truck} CFT)</Link>
              ); })()}
            </div>
          </>
        ) : (
          <p className="text-[#cfc6b4]">Enter length, width and depth to calculate.</p>
        )}
        <p className="bs-calc-note">Truck sizes are approximate — bigger trucks are available too. The exact load is confirmed when you order.</p>
      </div>
    </div>
  );
}
