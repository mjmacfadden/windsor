// Home page: the card maker. Also opens the original-style links
// (/?to=…&from=…&message=…&imageId=…&hide=true) that people shared from the old site.
import type { Metadata } from "next";
import { auth } from "@/auth";
import { findSavedLinkCard, getFavoriteIds, getSentCard, getUserName } from "@/lib/data";
import { getDesign, imageUrl, previewImageUrl, storeDate } from "@/lib/designs";
import CardDesigner from "@/components/CardDesigner";
import CardViewer from "@/components/CardViewer";
import SaveCardButton from "@/components/SaveCardButton";
import { cardQuery } from "@/lib/share";

function param(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const design = getDesign(param((await searchParams).imageId));
  return design ? { openGraph: { images: [previewImageUrl(design)] } } : {};
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const card = {
    designId: param(sp.imageId),
    to: param(sp.to),
    from: param(sp.from),
    message: param(sp.message),
  };

  const session = await auth();
  const userId = session?.user?.id;

  // A shared link (from someone who wasn't signed in): show only the card,
  // with a button to keep a copy in the card box.
  if (param(sp.hide) === "true") {
    const savedId = userId && getDesign(card.designId) ? await findSavedLinkCard(userId, card) : undefined;
    return (
      <CardViewer
        imageSrc={imageUrl(getDesign(card.designId))}
        to={card.to}
        from={card.from}
        message={card.message}
        countReadOf={
          getDesign(card.designId) && {
            designId: card.designId,
            cardKey: `link:${card.designId}:${card.to}:${card.from}:${card.message}`,
          }
        }
        saveButton={
          getDesign(card.designId) && (
            <SaveCardButton
              linkCard={card}
              cardId={savedId}
              returnTo={`/?${cardQuery(card, true)}`}
              signedIn={!!userId}
              initiallySaved={!!savedId}
            />
          )
        }
      />
    );
  }

  // /?edit=<id> from My cards: reopen one of your own sent cards to change it.
  const editId = param(sp.edit);
  const sent = editId && userId ? await getSentCard(editId) : undefined;
  const editing = sent && sent.userId === userId && !sent.deletedAt ? sent : undefined;

  return (
    <>
      {param(sp.account) === "deleted" && !userId && (
        <p className="account-deleted-note" role="status">
          Your account has been deleted.
        </p>
      )}
      <CardDesigner
        key={editing?.id ?? "new"}
        initial={
          editing
            ? { designId: editing.designId, to: editing.toName, from: editing.fromName, message: editing.message }
            : card
        }
        editing={editing ? { id: editing.id, handwritingUrl: editing.handwritingUrl } : undefined}
        signedIn={Boolean(userId)}
        accountFavorites={userId ? await getFavoriteIds(userId) : null}
        yourName={userId && !editing ? await getUserName(userId) : undefined}
        // ?today=YYYY-MM-DD previews another day's aisle, on your computer only.
        today={process.env.NODE_ENV !== "production" && /^\d{4}-\d{2}-\d{2}$/.test(param(sp.today)) ? param(sp.today) : storeDate()}
      />
    </>
  );
}
