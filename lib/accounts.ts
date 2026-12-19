// Removing accounts and cards. Server-only: these take any id, so only call
// them after checking who is asking (the user themselves, or an admin).
import "server-only";
import { and, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { db } from "@/db";
import { savedCards, sentCards, users, verificationTokens } from "@/db/schema";
import { removeHandwriting } from "@/lib/handwriting-store";

// Erases a card its sender deleted once no card box holds it anymore.
export async function eraseIfUnkept(cardId: string): Promise<void> {
  const [erased] = await db
    .delete(sentCards)
    .where(
      and(
        eq(sentCards.id, cardId),
        isNotNull(sentCards.deletedAt),
        sql`not exists (select 1 from ${savedCards} where ${savedCards.cardId} = ${cardId})`,
      ),
    )
    .returning({ handwritingUrl: sentCards.handwritingUrl });
  if (erased?.handwritingUrl) await removeHandwriting(erased.handwritingUrl);
}

// Removes a user and everything that is theirs: favorites, card box, sign-ins.
// Their sent cards go too, except ones someone saved to a card box: those stay
// there, hidden like a deleted card (see `deletedAt`), so one person leaving
// doesn't take away another's keepsake.
export async function removeUser(userId: string): Promise<void> {

  // Their sent cards: hide the ones someone kept, erase the rest.
  const mine = await db
    .select({
      id: sentCards.id,
      handwritingUrl: sentCards.handwritingUrl,
      kept: sql<boolean>`exists (select 1 from ${savedCards} where ${savedCards.cardId} = ${sentCards.id})`,
    })
    .from(sentCards)
    .where(eq(sentCards.userId, userId));
  const kept = mine.filter((c) => c.kept).map((c) => c.id);
  const erase = mine.filter((c) => !c.kept);
  if (kept.length > 0) {
    await db
      .update(sentCards)
      .set({ deletedAt: sql`coalesce(${sentCards.deletedAt}, now())` })
      .where(inArray(sentCards.id, kept));
  }
  if (erase.length > 0) {
    await db.delete(sentCards).where(inArray(sentCards.id, erase.map((c) => c.id)));
    for (const c of erase) if (c.handwritingUrl) await removeHandwriting(c.handwritingUrl);
  }

  // Cards in their own card box: once the account is gone, a card whose sender
  // already deleted it may be in nobody's box, so erase those after.
  const inTheirBox = await db.select({ cardId: savedCards.cardId }).from(savedCards).where(eq(savedCards.userId, userId));

  // Deleting the user also deletes their sign-ins, sessions, favorites and
  // card box (the tables point at users with "on delete cascade"), and empties
  // the sender of the kept cards above ("on delete set null").
  const [user] = await db.delete(users).where(eq(users.id, userId)).returning({ email: users.email });
  if (user?.email) await db.delete(verificationTokens).where(eq(verificationTokens.identifier, user.email));
  for (const { cardId } of inTheirBox) await eraseIfUnkept(cardId);
}

// Erases a card everywhere, card boxes included: for an admin removing a card
// that breaks the rules. Returns whether there was such a card.
export async function eraseCard(cardId: string): Promise<boolean> {
  const [erased] = await db.delete(sentCards).where(eq(sentCards.id, cardId)).returning({ handwritingUrl: sentCards.handwritingUrl });
  if (erased?.handwritingUrl) await removeHandwriting(erased.handwritingUrl);
  return !!erased;
}

// A long link card lives only in its link and can't be erased, but copies of it
// saved to card boxes can. Returns how many were erased.
export async function eraseLinkCardCopies(card: { designId: string; to: string; from: string; message: string }): Promise<number> {
  const erased = await db
    .delete(sentCards)
    .where(
      and(
        isNull(sentCards.userId),
        isNull(sentCards.handwritingUrl),
        eq(sentCards.designId, card.designId),
        eq(sentCards.toName, card.to),
        eq(sentCards.fromName, card.from),
        eq(sentCards.message, card.message),
      ),
    )
    .returning({ id: sentCards.id });
  return erased.length;
}
