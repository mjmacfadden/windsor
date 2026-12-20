// A saved card, opened from its short link: /c/<id>
// [slug] in the folder name makes this a dynamic route; the id arrives in `params`.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { getSentCard, isCardSaved } from "@/lib/data";
import { getDesign, imageUrl, previewImageUrl } from "@/lib/designs";
import CardViewer from "@/components/CardViewer";
import SaveCardButton from "@/components/SaveCardButton";

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const card = await getSentCard((await params).slug);
  if (!card || card.deletedAt) return {};
  const design = getDesign(card.designId);
  return {
    title: card.fromName ? `A card from ${card.fromName} · Windsor Greetings` : "Windsor Greetings",
    openGraph: design ? { images: [previewImageUrl(design)] } : undefined,
  };
}

export default async function SentCardPage({ params }: PageProps<"/c/[slug]">) {
  const card = await getSentCard((await params).slug);
  if (!card) notFound();
  // Whoever opens the card can keep it in their card box, unless they sent it.
  const userId = (await auth())?.user?.id;
  const ownCard = !!userId && userId === card.userId;
  const saved = !!userId && !ownCard && (await isCardSaved(userId, card.id));
  // A card its sender deleted opens only for the people who kept it.
  if (card.deletedAt && !saved) notFound();
  return (
    <CardViewer
      imageSrc={imageUrl(getDesign(card.designId))}
      to={card.toName}
      from={card.fromName}
      message={card.message}
      handwritingSrc={card.handwritingUrl}
      countReadOf={ownCard ? undefined : { designId: card.designId, cardKey: `c:${card.id}` }}
      saveButton={ownCard ? null : <SaveCardButton cardId={card.id} returnTo={`/c/${card.id}`} signedIn={!!userId} initiallySaved={saved} lastCopy={!!card.deletedAt} />}
    />
  );
}
