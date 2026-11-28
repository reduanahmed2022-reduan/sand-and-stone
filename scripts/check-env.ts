/**
 * Runs first in `vercel-build`. Stops the deploy with a clear message if a required
 * environment variable is missing or wrong (values are never printed).
 * Locally it only runs with --force:  npx tsx scripts/check-env.ts --force
 */
import "./load-env";
import { checkProductionEnv } from "../src/lib/env-check";

const onVercel = Boolean(process.env.VERCEL);
if (!onVercel && process.env.NODE_ENV !== "production" && !process.argv.includes("--force")) {
  console.log("Environment check skipped (not on Vercel).");
  process.exit(0);
}
const problems = checkProductionEnv();
for (const p of problems) console[p.level === "error" ? "error" : "warn"](`${p.level === "error" ? "✗ ERROR" : "! WARNING"}: ${p.message}`);
const errors = problems.filter((p) => p.level === "error");
if (errors.length) {
  console.error(`\nDeploy stopped: fix ${errors.length} environment variable problem(s) in Vercel → Project → Settings → Environment Variables, then redeploy.`);
  process.exit(1);
}
console.log("Environment check passed.");
