// Home page: the card maker. Also opens the original-style links
// (/?to=…&from=…&message=…&imageId=…&hide=true) that people shared from the old site.
import type { Metadata } from "next";
import { auth } from "@/auth";
import { getFavoriteIds, getSentCard } from "@/lib/data";
import { getDesign, imageUrl, storeDate } from "@/lib/designs";
import CardDesigner from "@/components/CardDesigner";
import CardViewer from "@/components/CardViewer";

function param(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const design = getDesign(param((await searchParams).imageId));
  return design ? { openGraph: { images: [imageUrl(design)] } } : {};
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const card = {
    designId: param(sp.imageId),
    to: param(sp.to),
    from: param(sp.from),
    message: param(sp.message),
  };

  // A shared link: show only the card.
  if (param(sp.hide) === "true") {
    return <CardViewer imageSrc={imageUrl(getDesign(card.designId))} to={card.to} from={card.from} message={card.message} />;
  }

  const session = await auth();
  const userId = session?.user?.id;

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
        // ?today=YYYY-MM-DD previews another day's aisle, on your computer only.
        today={process.env.NODE_ENV !== "production" && /^\d{4}-\d{2}-\d{2}$/.test(param(sp.today)) ? param(sp.today) : storeDate()}
      />
    </>
  );
}
