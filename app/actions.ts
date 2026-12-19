"use server";
// Server Actions: functions that run on the server but are called from the browser
// like ordinary async functions. Next.js turns each call into a POST request.
// Never trust the arguments: check who is signed in and validate input here.

import { and, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { auth, currentUserId, signIn, signOut } from "@/auth";
import { db } from "@/db";
import { favorites, savedCards, sentCards, users, verificationTokens } from "@/db/schema";
import { getDesign } from "@/lib/designs";
import { findSavedLinkCard, getFavoriteIds } from "@/lib/data";
import type { CardFields } from "@/lib/share";
import { checkHandwritingPng, removeHandwriting, storeHandwriting } from "@/lib/handwriting-store";

// Short, unambiguous codes for card links: /c/k7m2qx9p
const newCardId = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 8);

const LIMITS = { name: 100, message: 2000 };

async function requireUserId(): Promise<string> {
  const userId = await currentUserId();
  if (!userId) throw new Error("You need to be signed in.");
  return userId;
}

// ----- Favorites -----------------------------------------------------------

export async function setFavorite(designId: string, favorite: boolean): Promise<void> {
  const userId = await requireUserId();
  if (!getDesign(designId)) throw new Error("Unknown design.");
  if (favorite) {
    await db.insert(favorites).values({ userId, designId }).onConflictDoNothing();
  } else {
    await db
      .delete(favorites)
      .where(and(eq(favorites.userId, userId), eq(favorites.designId, designId)));
  }
}

// Copies favorites starred before signing in (kept in the browser) into the account.
export async function importFavorites(designIds: string[]): Promise<string[]> {
  const userId = await requireUserId();
  const valid = [...new Set(designIds)].filter((id) => getDesign(id));
  if (valid.length > 0) {
    await db
      .insert(favorites)
      .values(valid.map((designId) => ({ userId, designId })))
      .onConflictDoNothing();
  }
  return getFavoriteIds(userId);
}

// ----- Sent cards ----------------------------------------------------------

// A handwritten note arrives from the browser as a data: URL; check it's a PNG of the card's size.
function decodeHandwriting(imageDataUrl: string): Buffer {
  const prefix = "data:image/png;base64,";
  if (typeof imageDataUrl !== "string" || !imageDataUrl.startsWith(prefix)) throw new Error("That isn't a PNG image.");
  const bytes = Buffer.from(imageDataUrl.slice(prefix.length), "base64");
  checkHandwritingPng(bytes);
  return bytes;
}

export type CardInput = { designId: string; to: string; from: string; message: string };

// Saves the card to the signed-in user's history and returns its short id.
export async function saveCard(input: CardInput): Promise<string> {
  const userId = await requireUserId();
  if (!getDesign(input.designId)) throw new Error("Pick a design first.");
  const id = newCardId();
  await db.insert(sentCards).values({
    id,
    userId,
    designId: input.designId,
    toName: String(input.to ?? "").slice(0, LIMITS.name),
    fromName: String(input.from ?? "").slice(0, LIMITS.name),
    message: String(input.message ?? "").slice(0, LIMITS.message),
  });
  revalidatePath("/account");
  return id;
}

// Saves a handwritten card: the note is a card-sized PNG (from the browser,
// as a data: URL) shown on the back instead of To / From / message.
export async function saveHandwrittenCard(designId: string, imageDataUrl: string): Promise<string> {
  const userId = await requireUserId();
  if (!getDesign(designId)) throw new Error("Pick a design first.");
  const id = newCardId();
  const handwritingUrl = await storeHandwriting(id, decodeHandwriting(imageDataUrl));
  await db.insert(sentCards).values({ id, userId, designId, handwritingUrl });
  revalidatePath("/account");
  return id;
}

// Changes a card you already sent. The link stays the same, so whoever has it
// sees the new version. `note` says whether it's typed or handwritten; a
// handwritten one keeps its image unless a new one (`image`) comes along.
export type CardUpdate = CardInput & { note: "typed" | "hand"; image?: string };

export async function updateSentCard(id: string, input: CardUpdate): Promise<void> {
  const userId = await requireUserId();
  if (!getDesign(input.designId)) throw new Error("Pick a design first.");
  const [card] = await db
    .select()
    .from(sentCards)
    .where(and(eq(sentCards.id, id), eq(sentCards.userId, userId), isNull(sentCards.deletedAt)))
    .limit(1);
  if (!card) throw new Error("That card isn't yours to change.");

  let handwritingUrl: string | null = null;
  if (input.note === "hand") {
    if (input.image) {
      handwritingUrl = await storeHandwriting(id, decodeHandwriting(input.image));
    } else if (card.handwritingUrl) {
      handwritingUrl = card.handwritingUrl;
    } else {
      throw new Error("Add your handwritten note first.");
    }
  }

  await db
    .update(sentCards)
    .set(
      handwritingUrl
        ? { designId: input.designId, toName: "", fromName: "", message: "", handwritingUrl }
        : {
            designId: input.designId,
            toName: String(input.to ?? "").slice(0, LIMITS.name),
            fromName: String(input.from ?? "").slice(0, LIMITS.name),
            message: String(input.message ?? "").slice(0, LIMITS.message),
            handwritingUrl: null,
          },
    )
    .where(eq(sentCards.id, id));
  // The old image is no longer used once it's replaced or the card is typed.
  if (card.handwritingUrl && card.handwritingUrl !== handwritingUrl) await removeHandwriting(card.handwritingUrl);
  revalidatePath("/account");
  revalidatePath(`/c/${id}`);
}

// Deleting a card someone kept in their card box only hides it (see
// `deletedAt` in db/schema.ts): one person's tidying up shouldn't take away
// another's keepsake. A card nobody kept is erased.
export async function deleteSentCard(formData: FormData): Promise<void> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  // The userId check means people can only delete their own cards.
  const mine = and(eq(sentCards.id, id), eq(sentCards.userId, userId), isNull(sentCards.deletedAt));
  const [kept] = await db.select({ cardId: savedCards.cardId }).from(savedCards).where(eq(savedCards.cardId, id)).limit(1);
  if (kept) {
    await db.update(sentCards).set({ deletedAt: new Date() }).where(mine);
  } else {
    const [deleted] = await db.delete(sentCards).where(mine).returning({ handwritingUrl: sentCards.handwritingUrl });
    if (deleted?.handwritingUrl) await removeHandwriting(deleted.handwritingUrl);
  }
  revalidatePath("/account");
  revalidatePath(`/c/${id}`);
}

// Erases a card its sender deleted once no card box holds it anymore.
async function eraseIfUnkept(cardId: string): Promise<void> {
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

// ----- Card box: cards someone received and kept ---------------------------

export async function setCardSaved(cardId: string, saved: boolean): Promise<void> {
  const userId = await requireUserId();
  if (saved) {
    const [card] = await db.select({ userId: sentCards.userId }).from(sentCards).where(and(eq(sentCards.id, cardId), isNull(sentCards.deletedAt))).limit(1);
    if (!card) throw new Error("That card no longer exists.");
    if (card.userId === userId) throw new Error("This is a card you sent.");
    await db.insert(savedCards).values({ userId, cardId }).onConflictDoNothing();
  } else {
    await db.delete(savedCards).where(and(eq(savedCards.userId, userId), eq(savedCards.cardId, cardId)));
    await eraseIfUnkept(cardId);
  }
  revalidatePath("/account");
}

// ----- Sign in / out -------------------------------------------------------

export async function signInWithEmail(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  await signIn("resend", { email, redirectTo: safeRedirect(formData.get("next")) });
}

export async function signInWithGoogle(formData: FormData): Promise<void> {
  await signIn("google", { redirectTo: safeRedirect(formData.get("next")) });
}

export async function signOutAction(): Promise<void> {
  const session = await auth();
  if (session) await signOut({ redirectTo: "/" });
}

// A card sent without signing in lives only in its link (/?to=…&from=…), so
// there's nothing stored to save. Saving one stores a copy and puts it in the
// card box. The copy has no sender and is hidden like a deleted card: only the
// people who saved it can open it, and it's erased when the last one removes it.
export async function saveLinkCard(card: CardFields): Promise<string> {
  const userId = await requireUserId();
  if (!getDesign(card.designId ?? "")) throw new Error("Unknown design.");
  const copy = {
    designId: String(card.designId),
    to: String(card.to ?? "").slice(0, LIMITS.name),
    from: String(card.from ?? "").slice(0, LIMITS.name),
    message: String(card.message ?? "").slice(0, LIMITS.message),
  };
  const existing = await findSavedLinkCard(userId, copy);
  if (existing) return existing;
  const id = newCardId();
  await db.insert(sentCards).values({
    id,
    userId: null,
    designId: copy.designId,
    toName: copy.to,
    fromName: copy.from,
    message: copy.message,
    deletedAt: new Date(),
  });
  await db.insert(savedCards).values({ userId, cardId: id });
  revalidatePath("/account");
  return id;
}

// ----- Your name ------------------------------------------------------------

export async function setYourName(formData: FormData): Promise<void> {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim().slice(0, LIMITS.name);
  await db.update(users).set({ name: name || null }).where(eq(users.id, userId));
  revalidatePath("/account");
  revalidatePath("/");
}

// ----- Delete my account ---------------------------------------------------

// Removes the signed-in user and everything that is theirs: favorites, card
// box, sign-ins. Their sent cards go too, except ones someone saved to a card
// box: those stay there, hidden like a deleted card (see `deletedAt`), so one
// person leaving doesn't take away another's keepsake.
export async function deleteAccount(): Promise<void> {
  const userId = await requireUserId();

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

  // Their session row is gone; drop the now-useless cookie too.
  const jar = await cookies();
  for (const name of ["authjs.session-token", "__Secure-authjs.session-token"]) jar.delete(name);
  redirect("/?account=deleted");
}

// Only allow redirects back into this site after sign-in.
function safeRedirect(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
