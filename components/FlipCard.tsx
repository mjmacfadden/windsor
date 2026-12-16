"use client";
// The greeting card: a design on the front, the note on the back.
// Same markup and CSS classes as the original site; React state replaces classList toggling.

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
            <div className="back">
              <h2 id="to">To: {to}</h2>
              <h2 id="from">From: {from}</h2>
              <p id="message">{message}</p>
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
