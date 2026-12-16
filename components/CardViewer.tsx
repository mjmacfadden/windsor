"use client";
// What the recipient sees: just the card, starting on the front.
import { useState } from "react";
import Link from "next/link";
import FlipCard from "./FlipCard";

type Props = { imageSrc: string; to: string; from: string; message: string; handwritingSrc?: string | null };

export default function CardViewer(props: Props) {
  const [flipped, setFlipped] = useState(false);
  return (
    <main className="container py-3">
      <div className="row">
        <div className="col">
          <FlipCard {...props} flipped={flipped} onFlip={() => setFlipped((f) => !f)} />
          <p className="mt-4">
            <Link href="/" className="make-your-own">
              Make your own card <i className="bi bi-arrow-right" />
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
