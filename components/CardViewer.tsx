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
  // The design, to count this as a card read (left out when the sender opens their own).
  countReadOf?: string;
};

export default function CardViewer({ saveButton, countReadOf, ...props }: Props) {
  const [flipped, setFlipped] = useState(false);
  const counted = useRef(false);
  useEffect(() => {
    if (!countReadOf || counted.current) return;
    counted.current = true;
    countCard("read", countReadOf).catch(() => {});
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
