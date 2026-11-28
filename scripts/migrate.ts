import "./load-env";
import { connect } from "./db-connect";

(async () => {
  const c = await connect();
  console.log(`Running migrations (${c.kind})...`);
  await c.migrate();
  await c.close();
  console.log("Migrations complete.");
})().catch((e) => {
  console.error("Migration failed:", e);
  process.exit(1);
});
