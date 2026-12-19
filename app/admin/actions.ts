"use server";
// Admin-only Server Actions. Each one checks first: these can remove anyone's cards.
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reports } from "@/db/schema";
import { requireAdmin } from "@/lib/admin";
import { eraseCard, eraseLinkCardCopies, removeUser } from "@/lib/accounts";
import { parseCardLink } from "@/lib/report";

export type AdminState = { message?: string; error?: string };

// Removes the card a link points to, everywhere. A stored card (/c/…) is erased,
// card boxes included. A long link card can't be (it lives in the link), so its
// saved copies are erased instead. With a report id, closes that report too.
export async function removeCard(_: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const link = String(formData.get("link") ?? "");
  const reportId = Number(formData.get("reportId") ?? 0);
  const card = parseCardLink(link);
  if (!card) return { error: "That isn't a Windsor Greetings card link." };

  let message: string;
  if (card.cardId !== null) {
    message = (await eraseCard(card.cardId)) ? "Card deleted. Its link no longer works." : "That card was already gone.";
  } else {
    const n = await eraseLinkCardCopies(card);
    message = `This is a long link card, which lives in its link and can't be deleted. ${
      n === 1 ? "1 saved copy was" : `${n} saved copies were`
    } removed from card boxes.`;
  }
  if (reportId) {
    await db.update(reports).set({ status: "removed", resolvedAt: new Date() }).where(eq(reports.id, reportId));
  }
  revalidatePath("/admin");
  return { message };
}

export async function dismissReport(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number(formData.get("reportId") ?? 0);
  await db.update(reports).set({ status: "dismissed", resolvedAt: new Date() }).where(eq(reports.id, id));
  revalidatePath("/admin");
}

export async function adminDeleteUser(formData: FormData): Promise<void> {
  await requireAdmin();
  await removeUser(String(formData.get("userId") ?? ""));
  revalidatePath("/admin/users");
  revalidatePath("/admin");
}
