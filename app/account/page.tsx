// "My cards": the cards the signed-in user kept (card box), sent, and starred.
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getFavoriteIds, getUserName, listSavedCards, listSentCards } from "@/lib/data";
import { getDesign, imageUrl, thumbUrl } from "@/lib/designs";
import { signOutAction } from "@/app/actions";
import CopyLinkButton from "@/components/CopyLinkButton";
import DeleteCardButton from "@/components/DeleteCardButton";
import DeleteAccountButton from "@/components/DeleteAccountButton";
import YourNameForm from "@/components/YourNameForm";
import { isAdmin } from "@/lib/admin";

export const metadata = { title: "My cards · Windsor Greetings" };

export default async function AccountPage() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/signin?callbackUrl=/account");

  const [cards, kept, favoriteIds, name, admin] = await Promise.all([
    listSentCards(userId),
    listSavedCards(userId),
    getFavoriteIds(userId),
    getUserName(userId),
    isAdmin(),
  ]);
  const favoriteDesigns = favoriteIds.map(getDesign).filter((d) => d !== undefined);

  return (
    <main className="container py-4">
      <div className="narrow-page">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h1 className="h4 mb-0">My cards</h1>
            <p className="small text-muted mb-0">
              {session.user?.email}
              {admin && (
                <>
                  {" · "}
                  <Link href="/admin">Admin</Link>
                </>
              )}
            </p>
          </div>
          <form action={signOutAction}>
            <button className="btn btn-sm btn-outline-secondary">Sign out</button>
          </form>
        </div>

        <YourNameForm name={name} />

        <h2 className="h6 mt-4" id="card-box">Card box</h2>
        {kept.length === 0 ? (
          <p className="small text-muted">
            Cards people send you can be kept here. Open one and press <em>Save to my card box</em>.
          </p>
        ) : (
          <div className="card-box">
            {kept.map(({ card }) => (
              <Link key={card.id} href={`/c/${card.id}`} className="card-box-item">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl(getDesign(card.designId))} alt="" />
                <span className="card-box-from">{card.fromName ? `From ${card.fromName}` : "A card for you"}</span>
                <span className="card-box-date">{card.createdAt.toLocaleDateString("en-US", { dateStyle: "medium" })}</span>
              </Link>
            ))}
          </div>
        )}

        <h2 className="h6 mt-5">Sent cards</h2>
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
              <Link href={`/?edit=${card.id}`} className="btn btn-sm btn-outline-secondary" aria-label="Edit card" title="Edit card">
                <i className="bi bi-pencil" />
              </Link>
              <DeleteCardButton id={card.id} />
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

        <div className="account-danger">
          <DeleteAccountButton />
        </div>
      </div>
    </main>
  );
}
