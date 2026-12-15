// One Postgres connection pool for the whole app, using the DATABASE_URL environment variable.
//
// - On Vercel, DATABASE_URL points at your Neon database (the Neon integration sets it).
// - Locally, `npm run dev` starts a private Postgres on port 5433 (see scripts/dev.mts)
//   and points DATABASE_URL at it. So the app talks to Postgres the same way in both places.
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const url = process.env.DATABASE_URL;
if (!url && process.env.NEXT_PHASE !== "phase-production-build") {
  console.warn("DATABASE_URL is not set. Run `npm run dev`, or add it to .env.local.");
}

// Reuse the pool across hot reloads in development instead of opening a new one each time.
const globalForDb = globalThis as unknown as { pgClient?: ReturnType<typeof postgres> };

const client =
  globalForDb.pgClient ??
  postgres(url ?? "postgresql://missing-DATABASE_URL@localhost:5432/none", {
    prepare: false, // works with Neon's connection pooler
    max: process.env.VERCEL ? 1 : 10, // a serverless function handles one request at a time
    onnotice: () => {}, // hide Postgres "already exists, skipping" notices
  });
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export type Database = typeof db;
