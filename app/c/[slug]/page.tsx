// A saved card, opened from its short link: /c/<id>
// [slug] in the folder name makes this a dynamic route; the id arrives in `params`.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSentCard } from "@/lib/data";
import { getDesign, imageUrl } from "@/lib/designs";
import CardViewer from "@/components/CardViewer";

export async function generateMetadata({ params }: PageProps<"/c/[slug]">): Promise<Metadata> {
  const card = await getSentCard((await params).slug);
  if (!card) return {};
  return {
    title: card.fromName ? `A card from ${card.fromName} · Windsor Greetings` : "Windsor Greetings",
    openGraph: { images: [imageUrl(getDesign(card.designId))] },
  };
}

export default async function SentCardPage({ params }: PageProps<"/c/[slug]">) {
  const card = await getSentCard((await params).slug);
  if (!card) notFound();
  return (
    <CardViewer
      imageSrc={imageUrl(getDesign(card.designId))}
      to={card.toName}
      from={card.fromName}
      message={card.message}
      handwritingSrc={card.handwritingUrl}
    />
  );
}
