"use client";
// Test page for the handwriting idea: take a photo of a note on paper and see it
// cleaned up into pen strokes on a card. Nothing leaves the browser.

import { useEffect, useState } from "react";
import { prepareHandwriting, renderHandwriting, samplePhoto, type Prepared } from "@/lib/handwriting";

const INKS: { id: string; label: string; rgb: [number, number, number] }[] = [
  { id: "black", label: "Black", rgb: [24, 24, 28] },
  { id: "navy", label: "Navy", rgb: [24, 40, 96] },
  { id: "blue", label: "Blue", rgb: [30, 76, 186] },
];

type Result = { url: string; width: number; height: number } | "none";

export default function HandwritingLab() {
  const [original, setOriginal] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [sensitivity, setSensitivity] = useState(55);
  const [ink, setInk] = useState(INKS[1].id);
  const [removeEdgeMarks, setRemoveEdgeMarks] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timing, setTiming] = useState<number | null>(null);

  // Redraw whenever the photo or a setting changes (after a short pause while sliding).
  useEffect(() => {
    if (!prepared) return;
    const timer = setTimeout(() => {
      const t0 = performance.now();
      const canvas = renderHandwriting(prepared, {
        sensitivity,
        ink: INKS.find((i) => i.id === ink)!.rgb,
        removeEdgeMarks,
      });
      setResult(canvas ? { url: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height } : "none");
      setTiming(Math.round(performance.now() - t0));
    }, 60);
    return () => clearTimeout(timer);
  }, [prepared, sensitivity, ink, removeEdgeMarks]);

  async function openPhoto(file: File) {
    setError(null);
    setBusy(true);
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await img.decode(); // browsers apply the photo's rotation (EXIF) here
      setOriginal(url);
      setPrepared(prepareHandwriting(img, img.naturalWidth, img.naturalHeight));
    } catch {
      setError("That file couldn't be opened as a photo. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  function openSample() {
    setError(null);
    const canvas = samplePhoto();
    setOriginal(canvas.toDataURL("image/jpeg", 0.85));
    setPrepared(prepareHandwriting(canvas, canvas.width, canvas.height));
  }

  return (
    <main className="lab">
      <h1>Handwriting test</h1>
      <p className="lead-text">
        Write a short note on plain paper, then take a photo of it. Fill the frame with the paper and keep your shadow off it.
        This page is private and nothing you choose is uploaded.
      </p>

      <div className="lab-actions">
        <label className="btn btn-secondary">
          <i className="bi bi-camera" /> Take photo or choose image
          <input
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) openPhoto(file);
              e.target.value = ""; // allow choosing the same file again
            }}
          />
        </label>
        <button type="button" className="btn btn-outline-secondary" onClick={openSample}>
          Try a sample photo
        </button>
      </div>
      {busy && <p className="text-muted small">Reading the photo…</p>}
      {error && <p className="text-danger small">{error}</p>}

      {prepared && (
        <>
          <div className="lab-controls">
            <label className="form-label small mb-1" htmlFor="sensitivity">
              Ink strength: {sensitivity}
            </label>
            <input
              id="sensitivity"
              type="range"
              className="form-range"
              min={0}
              max={100}
              step={1}
              value={sensitivity}
              onChange={(e) => setSensitivity(Number(e.target.value))}
            />
            <p className="hint">Slide right if strokes look broken or faint; left if gray smudges show up.</p>

            <div className="ink-row" role="group" aria-label="Ink color">
              {INKS.map((i) => (
                <button
                  key={i.id}
                  type="button"
                  className={`btn btn-sm rounded-pill chip ${ink === i.id ? "btn-secondary" : "btn-outline-secondary"}`}
                  onClick={() => setInk(i.id)}
                >
                  <span className="swatch" style={{ background: `rgb(${i.rgb.join(",")})` }} /> {i.label}
                </button>
              ))}
            </div>

            <div className="form-check text-start d-inline-block mt-2">
              <input
                className="form-check-input"
                type="checkbox"
                id="edges"
                checked={removeEdgeMarks}
                onChange={(e) => setRemoveEdgeMarks(e.target.checked)}
              />
              <label className="form-check-label small" htmlFor="edges">
                Remove the table, shadows and paper edges
              </label>
            </div>
          </div>

          <div className="lab-compare">
            <figure>
              <figcaption>Your photo</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {original && <img src={original} alt="The original photo" className="lab-original" />}
            </figure>
            <figure>
              <figcaption>On the card</figcaption>
              <div className="lab-card">
                {result === "none" ? (
                  <p className="text-muted small">No writing found. Slide the ink strength to the right.</p>
                ) : result ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={result.url} alt="Your handwriting, cleaned up" />
                ) : null}
              </div>
            </figure>
          </div>

          {result && result !== "none" && (
            <p className="text-muted small">
              {result.width} × {result.height} pixels · cleaned up in {timing} ms ·{" "}
              <a href={result.url} download="handwriting.png" className="text-muted">
                Save image
              </a>
            </p>
          )}
        </>
      )}
    </main>
  );
}
