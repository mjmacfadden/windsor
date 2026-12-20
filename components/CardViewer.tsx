"use client";
// What the recipient sees: just the card, starting on the front.
import { useEffect, useRef, useState } from "react";
import { countCard } from "@/app/actions";
import Link from "next/link";
import FlipCard from "./FlipCard";

type Props = {
  imageSrc: string;
  to: string;
  from: string;
  message: string;
  handwritingSrc?: string | null;
  // Shown under the card: "Save to my card box", or nothing on your own cards.
  saveButton?: React.ReactNode;
  // To count this as a card read (left out when the sender opens their own):
  // its design, and something that identifies this one card.
  countReadOf?: { designId: string; cardKey: string };
};

// The cards this browser has opened, so a second opening counts as a read but
// not as a new reader. Kept only on this device (localStorage), as short
// fingerprints of the cards, never sent anywhere.
const OPENED = "wg-opened";

function fingerprint(s: string): string {
  let h = 0x811c9dc5; // FNV-1a
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(36);
}

// Records the card as opened here; true if this is the first time.
function firstOpening(cardKey: string): boolean {
  try {
    const opened: string[] = JSON.parse(localStorage.getItem(OPENED) ?? "[]");
    const f = fingerprint(cardKey);
    if (opened.includes(f)) return false;
    localStorage.setItem(OPENED, JSON.stringify([...opened, f].slice(-500)));
    return true;
  } catch {
    return true; // storage blocked: count it as new
  }
}

export default function CardViewer({ saveButton, countReadOf, ...props }: Props) {
  const [flipped, setFlipped] = useState(false);
  const counted = useRef(false);
  useEffect(() => {
    if (!countReadOf || counted.current) return;
    counted.current = true;
    countCard("read", countReadOf.designId).catch(() => {});
    if (firstOpening(countReadOf.cardKey)) countCard("reader", countReadOf.designId).catch(() => {});
  }, [countReadOf]);
  return (
    <main className="container py-3">
      <div className="row">
        <div className="col">
          <FlipCard {...props} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
          {saveButton && <div className="mt-4">{saveButton}</div>}
          <p className={saveButton ? "mt-3" : "mt-4"}>
            <Link href="/" className="make-your-own">
              Make your own card <i className="bi bi-arrow-right" />
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
