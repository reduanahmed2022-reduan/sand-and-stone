// Load .env for CLI scripts (Next.js loads it automatically for the app).
import { existsSync } from "node:fs";
for (const f of [".env.local", ".env"]) if (existsSync(f)) process.loadEnvFile(f);
