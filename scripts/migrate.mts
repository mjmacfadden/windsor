// Applies the SQL migrations in /drizzle to the Postgres database in DATABASE_URL.
// `npm run build` runs this first, so every Vercel deploy brings the database up to date.
// `npm run dev` runs it too, against the local PGlite server.
import { config } from "dotenv";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";

config({ path: [".env.local", ".env"] });

const url = process.env.DATABASE_URL;
if (!url) {
  console.log("migrate: no DATABASE_URL, skipping");
  process.exit(0);
}

const client = postgres(url, { max: 1, onnotice: () => {} });
await migrate(drizzle(client), { migrationsFolder: "drizzle" });
await client.end();
console.log("migrate: database is up to date");
