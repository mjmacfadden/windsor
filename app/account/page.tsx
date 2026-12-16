// "My cards": the signed-in user's sent cards and favorites.
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getFavoriteIds, listSentCards } from "@/lib/data";
import { getDesign, imageUrl, thumbUrl } from "@/lib/designs";
import { deleteSentCard, signOutAction } from "@/app/actions";
import CopyLinkButton from "@/components/CopyLinkButton";

export const metadata = { title: "My cards · Windsor Greetings" };

export default async function AccountPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/signin?callbackUrl=/account");

  const [cards, favoriteIds] = await Promise.all([listSentCards(userId), getFavoriteIds(userId)]);
  const favoriteDesigns = favoriteIds.map(getDesign).filter((d) => d !== undefined);

  return (
    <main className="container py-4">
      <div className="narrow-page">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h1 className="h4 mb-0">My cards</h1>
            <p className="small text-muted mb-0">{session.user?.email}</p>
          </div>
          <form action={signOutAction}>
            <button className="btn btn-sm btn-outline-secondary">Sign out</button>
          </form>
        </div>

        <h2 className="h6 mt-4">Sent cards</h2>
        {cards.length === 0 ? (
          <p className="small text-muted">
            Nothing yet. <Link href="/">Make a card</Link> and press Share: it will show up here.
          </p>
        ) : (
          cards.map((card) => (
            <div className="sent-card" key={card.id}>
              <Link href={`/c/${card.id}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl(getDesign(card.designId))} alt="" />
              </Link>
              <div className="meta">
                {card.handwritingUrl ? (
                  <p className="text-muted">
                    <i className="bi bi-pen" /> Handwritten note
                  </p>
                ) : (
                  <>
                    <p><strong>To:</strong> {card.toName || "—"}</p>
                    <p className="text-muted">{card.message || "No message"}</p>
                  </>
                )}
                <p className="text-muted small">{card.createdAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</p>
              </div>
              <CopyLinkButton path={`/c/${card.id}`} />
              <form action={deleteSentCard}>
                <input type="hidden" name="id" value={card.id} />
                <button className="btn btn-sm btn-outline-danger" aria-label="Delete card">
                  <i className="bi bi-trash" />
                </button>
              </form>
            </div>
          ))
        )}

        <h2 className="h6 mt-5">Favorite designs</h2>
        {favoriteDesigns.length === 0 ? (
          <p className="small text-muted">Star designs on the home page to keep them here.</p>
        ) : (
          <div>
            {favoriteDesigns.map((d) => (
              <Link key={d.id} href={`/?imageId=${d.id}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbUrl(d)} alt={d.name} className="thumb img-thumbnail" style={{ maxWidth: 90 }} />
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
