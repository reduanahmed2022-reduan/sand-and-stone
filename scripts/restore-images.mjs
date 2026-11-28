// Site photos are stored as base64 text in assets/images-b64 so they can be
// pushed to GitHub as plain text. This script rebuilds public/images/*.webp
// from them before every build (and before dev). Safe to run many times.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const srcDir = join(root, "assets", "images-b64");
const outDir = join(root, "public", "images");

if (!existsSync(srcDir)) {
  console.log("restore-images: no assets/images-b64 folder, skipping");
  process.exit(0);
}
mkdirSync(outDir, { recursive: true });
let written = 0;
for (const name of readdirSync(srcDir)) {
  if (!name.endsWith(".b64")) continue;
  const bytes = Buffer.from(readFileSync(join(srcDir, name), "utf8").replace(/\s+/g, ""), "base64");
  const target = join(outDir, name.slice(0, -4));
  if (existsSync(target) && readFileSync(target).equals(bytes)) continue;
  writeFileSync(target, bytes);
  written++;
}
console.log(`restore-images: ${written} photo(s) written to public/images`);
