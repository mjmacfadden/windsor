// `npm run dev`: start a local Postgres, bring it up to date, then start Next.js.
//
// Postgres comes from the embedded-postgres package: a real Postgres binary inside
// node_modules, so nothing is installed on your computer. Data is kept in ./.pgdata
// (git ignores it). Delete that folder to start over with an empty database.
//
// To develop against a remote database (your Neon one) instead, put its DATABASE_URL
// in .env.local and run `npm run dev:remote-db`.
import { existsSync } from "node:fs";
import { spawn } from "node:child_process";
import EmbeddedPostgres from "embedded-postgres";

const PORT = 5433; // not 5432, to stay clear of any Postgres you install later
const pg = new EmbeddedPostgres({
  databaseDir: "./.pgdata",
  port: PORT,
  user: "postgres",
  password: "postgres",
  persistent: true,
  onLog: () => {}, // keep the terminal quiet; errors still print
});

const firstRun = !existsSync("./.pgdata/PG_VERSION");
if (firstRun) await pg.initialise();
await pg.start();
if (firstRun) await pg.createDatabase("windsor");

const env = {
  ...process.env,
  DATABASE_URL: `postgresql://postgres:postgres@localhost:${PORT}/windsor`,
};
console.log(`Local Postgres running on port ${PORT} (data in ./.pgdata)`);

function run(cmd: string, args: string[]) {
  return spawn(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });
}

let shuttingDown = false;
async function shutdown(code: number) {
  if (shuttingDown) return;
  shuttingDown = true;
  await pg.stop();
  process.exit(code);
}
process.on("SIGINT", () => {}); // Ctrl+C reaches Next.js too; stop Postgres once it exits
process.on("SIGTERM", () => next?.kill("SIGTERM"));

let next: ReturnType<typeof spawn> | undefined;
const migrate = run("npx", ["tsx", "scripts/migrate.mts"]);
migrate.on("exit", (code) => {
  if (code !== 0) return shutdown(code ?? 1);
  next = run("npx", ["next", "dev", ...process.argv.slice(2)]);
  next.on("exit", (c) => shutdown(c ?? 0));
});
