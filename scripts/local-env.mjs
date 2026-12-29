import { randomBytes } from "node:crypto";
import { writeFileSync } from "node:fs";

const password = randomBytes(32).toString("base64url");
const database = new URL("postgresql://localhost:5432/minemind");
database.username = "minemind";
database.password = password;
try {
  writeFileSync(
    ".env",
    `DATABASE_URL=${database}\nPOSTGRES_PASSWORD=${password}\nAPP_ORIGIN=http://localhost:3000\nDEV_AUTH_LINKS=true\nEMAIL_PROVIDER=none\n`,
    { flag: "wx", mode: 0o600 },
  );
  console.log("Created .env with random local database credentials.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.error(
    ".env already exists. Keep it and configure POSTGRES_PASSWORD to match its local database URL.",
  );
  process.exitCode = 1;
}
