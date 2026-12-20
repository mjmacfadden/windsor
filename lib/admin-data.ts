// Reads for the admin dashboard. Server-only; pages check requireAdminPage first.
import "server-only";
import { count, desc, eq, gte, ilike, isNull, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { accounts, cardStats, favorites, reports, savedCards, sentCards, users } from "@/db/schema";

export async function overview() {
  const [[u], [c], [k], [r]] = await Promise.all([
    db.select({ n: count() }).from(users),
    db.select({ n: count() }).from(sentCards).where(isNull(sentCards.deletedAt)),
    db.select({ n: count() }).from(savedCards),
    db.select({ n: count() }).from(reports).where(eq(reports.status, "open")),
  ]);
  return { users: u.n, storedCards: c.n, cardBoxSaves: k.n, openReports: r.n };
}

// Totals per day and kind since `from` ("YYYY-MM-DD").
export async function dailyStats(from: string) {
  return db
    .select({ day: cardStats.day, kind: cardStats.kind, n: sql<number>`sum(${cardStats.count})::int` })
    .from(cardStats)
    .where(gte(cardStats.day, from))
    .groupBy(cardStats.day, cardStats.kind);
}

// New accounts per day since `from`, from the users table (all time, unlike the counts).
export async function dailySignups(from: string) {
  return db
    // created_at is stored without a zone, in the database's own time (UTC on Neon).
    .select({ day: sql<string>`to_char((${users.createdAt} at time zone current_setting('TimeZone')) at time zone 'America/Chicago', 'YYYY-MM-DD')`, n: count() })
    .from(users)
    .where(gte(users.createdAt, sql`${from}::date`))
    .groupBy(sql`1`);
}

export async function firstCountedDay(): Promise<string | null> {
  const [row] = await db.select({ day: sql<string | null>`min(${cardStats.day})::text` }).from(cardStats);
  return row?.day ?? null;
}

// Per design: shared and read (counted), sent with an account and saved to card boxes (all time).
export async function designTotals() {
  const [counted, sent, saved] = await Promise.all([
    db
      .select({ designId: cardStats.designId, kind: cardStats.kind, n: sql<number>`sum(${cardStats.count})::int` })
      .from(cardStats)
      .groupBy(cardStats.designId, cardStats.kind),
    db.select({ designId: sentCards.designId, n: count() }).from(sentCards).where(sql`${sentCards.userId} is not null`).groupBy(sentCards.designId),
    db
      .select({ designId: sentCards.designId, n: count() })
      .from(savedCards)
      .innerJoin(sentCards, eq(savedCards.cardId, sentCards.id))
      .groupBy(sentCards.designId),
  ]);
  const totals = new Map<string, { made: number; shared: number; read: number; reader: number; sent: number; saved: number }>();
  const row = (id: string) => {
    if (!totals.has(id)) totals.set(id, { made: 0, shared: 0, read: 0, reader: 0, sent: 0, saved: 0 });
    return totals.get(id)!;
  };
  for (const c of counted) row(c.designId)[c.kind] += c.n;
  for (const s of sent) row(s.designId).sent += s.n;
  for (const s of saved) row(s.designId).saved += s.n;
  return totals;
}

export async function openReports() {
  return db
    .select({ report: reports, card: sentCards })
    .from(reports)
    .leftJoin(sentCards, eq(reports.cardId, sentCards.id))
    .where(eq(reports.status, "open"))
    .orderBy(desc(reports.createdAt));
}

// Users, newest first, optionally filtered by email or name.
export async function listUsers(query: string) {
  const q = query.trim();
  return db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      createdAt: users.createdAt,
      // "users"."id" is written out: inside these subqueries a bare "id" would
      // mean the subquery table's own id column (sent_cards has one).
      google: sql<boolean>`exists (select 1 from ${accounts} where ${accounts.userId} = "users"."id" and ${accounts.provider} = 'google')`,
      sent: sql<number>`(select count(*) from ${sentCards} where ${sentCards.userId} = "users"."id" and ${sentCards.deletedAt} is null)::int`,
      kept: sql<number>`(select count(*) from ${savedCards} where ${savedCards.userId} = "users"."id")::int`,
      favorites: sql<number>`(select count(*) from ${favorites} where ${favorites.userId} = "users"."id")::int`,
    })
    .from(users)
    .where(q ? or(ilike(users.email, `%${q}%`), ilike(users.name, `%${q}%`)) : undefined)
    .orderBy(desc(users.createdAt))
    .limit(200);
}
