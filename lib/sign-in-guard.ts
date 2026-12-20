// Bot protection for "Email me a sign-in link". Bots fill sign-in forms with
// strangers' addresses; each one would get an email they never asked for, and
// enough of them hurt the site's email reputation.
import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { and, count, eq, gte, lt, sql } from "drizzle-orm";
import { db } from "@/db";
import { signInRequests } from "@/db/schema";

const PER_EMAIL_PER_HOUR = 3;
const PER_VISITOR_PER_HOUR = 10;

// The form's hidden "website" field. People never see it; form-filling bots
// fill in every field they find.
export const TRAP_FIELD = "website";

async function visitorKey(): Promise<string> {
  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  return createHash("sha256").update(`${process.env.AUTH_SECRET ?? ""}:${ip}`).digest("hex").slice(0, 32);
}

// "ok": send the email. "bot": quietly send nothing. "limit": too many requests.
export async function checkSignInRequest(formData: FormData, email: string): Promise<"ok" | "bot" | "limit"> {
  if (String(formData.get(TRAP_FIELD) ?? "") !== "") return "bot";

  const visitor = await visitorKey();
  // Times are compared in the database, which also stamps `at`, so both use its clock.
  const hourAgo = sql`now() - interval '1 hour'`;
  await db.delete(signInRequests).where(lt(signInRequests.at, sql`now() - interval '1 day'`));
  const [[byEmail], [byVisitor]] = await Promise.all([
    db.select({ n: count() }).from(signInRequests).where(and(eq(signInRequests.email, email), gte(signInRequests.at, hourAgo))),
    db.select({ n: count() }).from(signInRequests).where(and(eq(signInRequests.visitor, visitor), gte(signInRequests.at, hourAgo))),
  ]);
  if (byEmail.n >= PER_EMAIL_PER_HOUR || byVisitor.n >= PER_VISITOR_PER_HOUR) return "limit";

  await db.insert(signInRequests).values({ email, visitor });
  return "ok";
}
