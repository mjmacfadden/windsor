"use client";
// "Save to my card box", under a card someone received. Signed-out visitors
// are sent to sign in first and come back to the card.
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { setCardSaved } from "@/app/actions";

// `senderDeleted`: the sender deleted the card, so this card box may hold the
// last copy; removing it erases the card for good.
type Props = { cardId: string; signedIn: boolean; initiallySaved: boolean; senderDeleted?: boolean };

export default function SaveCardButton({ cardId, signedIn, initiallySaved, senderDeleted }: Props) {
  const [saved, setSaved] = useState(initiallySaved);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();

  if (!signedIn) {
    return (
      <Link href={`/signin?callbackUrl=${encodeURIComponent(`/c/${cardId}`)}`} className="btn btn-sm btn-outline-secondary save-card">
        <i className="bi bi-box2-heart" /> Save to my card box
      </Link>
    );
  }

  const toggle = () => {
    if (
      saved &&
      senderDeleted &&
      !window.confirm("The sender deleted this card. If you take it out of your card box, you won't be able to open it again.")
    ) {
      return;
    }
    startTransition(async () => {
      setError("");
      try {
        await setCardSaved(cardId, !saved);
        // A deleted card taken out of the card box is gone: back to My cards.
        if (saved && senderDeleted) return router.push("/account");
        setSaved(!saved);
      } catch {
        setError("Couldn't save the card. Try again.");
      }
    });
  };

  return (
    <>
      <button type="button" className={`btn btn-sm save-card ${saved ? "btn-secondary" : "btn-outline-secondary"}`} onClick={toggle} disabled={pending}>
        <i className={`bi ${saved ? "bi-check2" : "bi-box2-heart"}`} /> {saved ? "In your card box" : "Save to my card box"}
      </button>
      {saved && (
        <Link href="/account#card-box" className="small ms-2">
          See it
        </Link>
      )}
      {error && <p className="small text-danger mt-1 mb-0">{error}</p>}
    </>
  );
}
