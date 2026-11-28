/** Seeds products, sizes and default settings. See src/db/seed.ts for what is (and is never) changed. */
import "./load-env";
import { connect } from "./db-connect";
import { seedDatabase } from "../src/db/seed";

(async () => {
  const c = await connect();
  await seedDatabase(c.db, (m) => console.log(m));
  console.log("Seed complete.");
  await c.close();
})().catch((e) => {
  console.error("Seed failed:", e);
  process.exit(1);
});
