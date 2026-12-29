import "server-only";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export type MineMindDatabase = NodePgDatabase<typeof schema>;
type Database = MineMindDatabase;
type DatabaseGlobal = typeof globalThis & {
  mineMindPool?: Pool;
  mineMindDb?: Database;
};

export function getDatabase(): Database {
  const globalDatabase = globalThis as DatabaseGlobal;
  if (globalDatabase.mineMindDb) return globalDatabase.mineMindDb;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString)
    throw new Error("DATABASE_URL is required to access PostgreSQL.");
  const pool =
    globalDatabase.mineMindPool ?? new Pool({ connectionString, max: 5 });
  globalDatabase.mineMindPool = pool;
  globalDatabase.mineMindDb = drizzle(pool, { schema });
  return globalDatabase.mineMindDb;
}
