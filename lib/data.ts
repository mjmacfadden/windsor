// Reads that take a user id. They live here, not in app/actions.ts, because every
// export of a "use server" file can be called from the browser with any arguments.
// "server-only" makes the build fail if a client component ever imports this file.
import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { favorites, sentCards } from "@/db/schema";

export async function getFavoriteIds(userId: string): Promise<string[]> {
  const rows = await db
    .select({ designId: favorites.designId })
    .from(favorites)
    .where(eq(favorites.userId, userId));
  return rows.map((r) => r.designId);
}

export async function listSentCards(userId: string) {
  return db
    .select()
    .from(sentCards)
    .where(eq(sentCards.userId, userId))
    .orderBy(desc(sentCards.createdAt));
}

export async function getSentCard(id: string) {
  const [card] = await db.select().from(sentCards).where(eq(sentCards.id, id)).limit(1);
  return card;
}
