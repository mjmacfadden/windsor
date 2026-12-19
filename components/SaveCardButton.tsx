"use client";
// "Save to my card box", under a card someone received. Signed-out visitors
// are sent to sign in first and come back to the card.
//
// Two kinds of card: a stored one (/c/<id>, `cardId`), or a link card sent
// without signing in (/?to=…&from=…, `linkCard`), which lives only in its
// link. Saving a link card stores a copy first (see saveLinkCard).
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveLinkCard, setCardSaved } from "@/app/actions";
import type { CardFields } from "@/lib/share";

type Props = {
  signedIn: boolean;
  // Where to come back to after signing in: the card's own address.
  returnTo: string;
  cardId?: string;
  linkCard?: CardFields;
  initiallySaved: boolean;
  // Only the people who saved it can open this card (its sender deleted it, or
  // it's a copy of a link card), so taking it out of the card box erases it.
  lastCopy?: boolean;
};

export default function SaveCardButton({ signedIn, returnTo, cardId: storedId, linkCard, initiallySaved, lastCopy }: Props) {
  const [cardId, setCardId] = useState(storedId);
  const [saved, setSaved] = useState(initiallySaved);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();

  if (!signedIn) {
    return (
      <Link href={`/signin?callbackUrl=${encodeURIComponent(returnTo)}`} className="btn btn-sm btn-outline-secondary save-card">
        <i className="bi bi-box2-heart" /> Save to my card box
      </Link>
    );
  }

  // A link card's copy, once saved, can only be opened from the card box.
  const onlyInBox = lastCopy || !!linkCard;

  const toggle = () => {
    if (
      saved &&
      onlyInBox &&
      !window.confirm("If you take this card out of your card box, it can't be opened from there again.")
    ) {
      return;
    }
    startTransition(async () => {
      setError("");
      try {
        if (!saved && !cardId && linkCard) {
          setCardId(await saveLinkCard(linkCard));
        } else if (cardId) {
          await setCardSaved(cardId, !saved);
          // A card only the card box could open is gone now: back to My cards.
          if (saved && lastCopy) return router.push("/account");
          // A link card's copy is erased once unsaved; saving again makes a new one.
          if (saved && linkCard) setCardId(undefined);
        }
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
