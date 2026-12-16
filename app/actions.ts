"use server";
// Server Actions: functions that run on the server but are called from the browser
// like ordinary async functions. Next.js turns each call into a POST request.
// Never trust the arguments: check who is signed in and validate input here.

import { and, eq } from "drizzle-orm";
import { customAlphabet } from "nanoid";
import { revalidatePath } from "next/cache";
import { auth, currentUserId, signIn, signOut } from "@/auth";
import { db } from "@/db";
import { favorites, sentCards } from "@/db/schema";
import { getDesign } from "@/lib/designs";
import { getFavoriteIds } from "@/lib/data";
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
  const prefix = "data:image/png;base64,";
  if (typeof imageDataUrl !== "string" || !imageDataUrl.startsWith(prefix)) throw new Error("That isn't a PNG image.");
  const bytes = Buffer.from(imageDataUrl.slice(prefix.length), "base64");
  checkHandwritingPng(bytes);
  const id = newCardId();
  const handwritingUrl = await storeHandwriting(id, bytes);
  await db.insert(sentCards).values({ id, userId, designId, handwritingUrl });
  revalidatePath("/account");
  return id;
}

export async function deleteSentCard(formData: FormData): Promise<void> {
  const userId = await requireUserId();
  const id = String(formData.get("id") ?? "");
  // The userId check means people can only delete their own cards.
  const [deleted] = await db
    .delete(sentCards)
    .where(and(eq(sentCards.id, id), eq(sentCards.userId, userId)))
    .returning({ handwritingUrl: sentCards.handwritingUrl });
  if (deleted?.handwritingUrl) await removeHandwriting(deleted.handwritingUrl);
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

// Only allow redirects back into this site after sign-in.
function safeRedirect(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/";
}
