// Config for drizzle-kit, the CLI that turns db/schema.ts into SQL migrations.
//   npm run db:generate   write a new migration into /drizzle after editing the schema
//   npm run db:studio     browse the database in your web browser (needs DATABASE_URL)
import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

config({ path: [".env.local", ".env"] });

export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL ?? "" },
});
