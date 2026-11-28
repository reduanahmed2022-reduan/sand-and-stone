/** Usage: npm run hash-password -- "your-strong-password"  -> prints ADMIN_PASSWORD_HASH value */
import { randomBytes, scryptSync } from "node:crypto";
const pw = process.argv[2];
if (!pw || pw.length < 10) {
  console.error('Usage: npm run hash-password -- "a-strong-password (10+ chars)"');
  process.exit(1);
}
const salt = randomBytes(16);
console.log(`ADMIN_PASSWORD_HASH=scrypt$${salt.toString("hex")}$${scryptSync(pw, salt, 32).toString("hex")}`);
