"use client";
// The greeting card: a design on the front, the note on the back.
// Same markup and CSS classes as the original site; React state replaces classList toggling.

import { useLayoutEffect, useRef } from "react";

// The message is this big (px) when it fits, and shrinks as far as it has to.
const MESSAGE_SIZE = 22;
const SMALLEST_SIZE = 5; // past this the card scrolls instead

// Picks the biggest text size at which the whole message fits on the card, and
// again whenever the card changes size (another screen, a turned phone).
function useFittedMessage(to: string, from: string, message: string, typed: boolean) {
  const backRef = useRef<HTMLDivElement>(null);
  const messageRef = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    const back = backRef.current;
    const text = messageRef.current;
    if (!back || !text) return;
    const fit = () => {
      const fits = (size: number) => {
        text.style.fontSize = `${size}px`;
        return back.scrollHeight <= back.clientHeight;
      };
      if (fits(MESSAGE_SIZE)) return;
      let low = SMALLEST_SIZE;
      let high = MESSAGE_SIZE;
      while (high - low > 0.25) {
        const middle = (low + high) / 2;
        if (fits(middle)) low = middle;
        else high = middle;
      }
      fits(low);
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(back);
    document.fonts.ready.then(fit); // the real font is a different width from its stand-in
    return () => observer.disconnect();
  }, [to, from, message, typed]);
  return { backRef, messageRef };
}

type Props = {
  imageSrc: string;
  to: string;
  from: string;
  message: string;
  // A handwritten note (card-sized image); shown on the back instead of To / From / message.
  handwritingSrc?: string | null;
  flipped: boolean;
  onFlip: () => void;
};

export default function FlipCard({ imageSrc, to, from, message, handwritingSrc, flipped, onFlip }: Props) {
  const { backRef, messageRef } = useFittedMessage(to, from, message, !handwritingSrc);
  return (
    <>
      <div className="center-card">
        <div className={flipped ? "flip flipped" : "flip"} onClick={onFlip}>
          <div className="front" style={{ backgroundImage: `url(${imageSrc})` }} />
          {handwritingSrc ? (
            <div className="back handwritten">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={handwritingSrc} alt="A handwritten note" />
            </div>
          ) : (
            <div className="back" ref={backRef}>
              <h2 id="to"><span className="label">To:</span> {to}</h2>
              <h2 id="from"><span className="label">From:</span> {from}</h2>
              <p id="message" ref={messageRef}>{message}</p>
            </div>
          )}
        </div>
      </div>
      <p className="arrow jiggle" id="flipTrigger" onClick={onFlip}>
        click to flip{" "}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/arrow_up.png" className="arrow" alt="" />
      </p>
    </>
  );
}
