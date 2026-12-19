// Reads that take a user id. They live here, not in app/actions.ts, because every
// export of a "use server" file can be called from the browser with any arguments.
// "server-only" makes the build fail if a client component ever imports this file.
import "server-only";
import { and, desc, eq, isNull } from "drizzle-orm";
import type { CardFields } from "@/lib/share";
import { db } from "@/db";
import { favorites, savedCards, sentCards, users } from "@/db/schema";

// The name a user goes by, used for "From" on new cards. Google sign-ups start
// with their Google name; email sign-ups start with none.
export async function getUserName(userId: string): Promise<string> {
  const [row] = await db.select({ name: users.name }).from(users).where(eq(users.id, userId)).limit(1);
  return row?.name ?? "";
}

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
    .where(and(eq(sentCards.userId, userId), isNull(sentCards.deletedAt)))
    .orderBy(desc(sentCards.createdAt));
}

// The cards in a user's card box, newest saved first.
export async function listSavedCards(userId: string) {
  return db
    .select({ card: sentCards, savedAt: savedCards.createdAt })
    .from(savedCards)
    .innerJoin(sentCards, eq(savedCards.cardId, sentCards.id))
    .where(eq(savedCards.userId, userId))
    .orderBy(desc(savedCards.createdAt));
}

export async function isCardSaved(userId: string, cardId: string): Promise<boolean> {
  const [row] = await db
    .select({ cardId: savedCards.cardId })
    .from(savedCards)
    .where(and(eq(savedCards.userId, userId), eq(savedCards.cardId, cardId)))
    .limit(1);
  return !!row;
}

// A copy of a link card (one sent without signing in) that this user already
// saved, so opening the same link again shows it as saved instead of saving twice.
export async function findSavedLinkCard(userId: string, card: CardFields): Promise<string | undefined> {
  const [row] = await db
    .select({ id: sentCards.id })
    .from(savedCards)
    .innerJoin(sentCards, eq(savedCards.cardId, sentCards.id))
    .where(
      and(
        eq(savedCards.userId, userId),
        isNull(sentCards.userId),
        isNull(sentCards.handwritingUrl),
        eq(sentCards.designId, card.designId ?? ""),
        eq(sentCards.toName, card.to),
        eq(sentCards.fromName, card.from),
        eq(sentCards.message, card.message),
      ),
    )
    .limit(1);
  return row?.id;
}

// Any card by its id, including one its sender deleted (check `deletedAt`).
export async function getSentCard(id: string) {
  const [card] = await db.select().from(sentCards).where(eq(sentCards.id, id)).limit(1);
  return card;
}
