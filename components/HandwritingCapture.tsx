"use client";
// "Write it by hand": photograph a note on paper (live camera, or upload a photo),
// clean it up into pen strokes, place it on the card, then hand back a card-sized
// PNG with onUse(). Opens over the card maker; nothing leaves the browser until
// the card is shared.

import { useEffect, useRef, useState } from "react";
import { prepareHandwriting, renderHandwriting, saveArrangedInk, type InkView, type Prepared } from "@/lib/handwriting";
import InkArranger, { DEFAULT_VIEW } from "./InkArranger";

const PENS = [
  { label: "Black", hex: "#18181c" },
  { label: "Navy", hex: "#182860" },
  { label: "Blue", hex: "#1e4cba" },
];

// The camera view and the picture it takes have the card's shape (4:5, portrait),
// so the note fills the card's writing space the way it was framed.
const CARD_RATIO = 4 / 5; // width ÷ height, as in .flip > .back in globals.css
// The dashed guide sits this far in from each edge; the picture is cropped to it,
// which leaves most of the room behind the paper out.
const GUIDE_INSET = 0.06;

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

type Props = { open: boolean; onUse: (pngDataUrl: string) => void; onClose: () => void };

export default function HandwritingCapture({ open, onUse, onClose }: Props) {
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [view, setView] = useState<InkView>(DEFAULT_VIEW);
  const [sensitivity, setSensitivity] = useState(55);
  const [pen, setPen] = useState(PENS[1].hex);
  const [removeEdgeMarks, setRemoveEdgeMarks] = useState(true);
  const [ink, setInk] = useState<string | "none" | null>(null); // the cleaned-up writing, as an image URL
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live camera. "environment" is a phone's back camera; "user" is the front
  // one, and a laptop's webcam whichever is asked for.
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  // Turn the camera off when it's replaced or this is removed.
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);

  function close() {
    setStream(null); // camera off
    onClose();
  }

  // Redraw whenever the photo or a setting changes (after a short pause while sliding).
  useEffect(() => {
    if (!prepared) return;
    const timer = setTimeout(() => {
      const canvas = renderHandwriting(prepared, { sensitivity, ink: hexToRgb(pen), removeEdgeMarks });
      setInk(canvas ? canvas.toDataURL("image/png") : "none");
    }, 60);
    return () => clearTimeout(timer);
  }, [prepared, sensitivity, pen, removeEdgeMarks]);

  function loadPrepared(p: Prepared) {
    setPrepared(p);
    setView(DEFAULT_VIEW);
  }

  async function openPhoto(file: File) {
    setError(null);
    setBusy(true);
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.src = url;
      await img.decode(); // browsers apply the photo's rotation (EXIF) here
      loadPrepared(prepareHandwriting(img, img.naturalWidth, img.naturalHeight));
      URL.revokeObjectURL(url);
    } catch {
      setError("That file couldn't be opened as a photo. Try a JPG or PNG.");
    } finally {
      setBusy(false);
    }
  }

  async function startCamera(want: "environment" | "user" = facing) {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("This browser can't use the camera here. Upload a photo instead.");
      return;
    }
    stream?.getTracks().forEach((t) => t.stop());
    try {
      const s = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: want }, width: { ideal: 1920 }, height: { ideal: 1920 } },
        audio: false,
      });
      setFacing(want);
      setStream(s);
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setError(
        name === "NotAllowedError"
          ? "Camera access was blocked. Allow it in your browser's settings, or upload a photo instead."
          : name === "NotFoundError"
            ? "No camera was found. Upload a photo instead."
            : "The camera couldn't start. Upload a photo instead.",
      );
    }
  }

  // Take the current frame, cropped to the guide, then turn the camera off.
  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    // The view shows the middle of the camera frame at the card's shape
    // (object-fit: cover); cut out that same part, then the guide inside it.
    const vw = video.videoWidth, vh = video.videoHeight;
    const viewW = Math.min(vw, vh * CARD_RATIO);
    const viewH = viewW / CARD_RATIO;
    const sw = Math.round(viewW * (1 - 2 * GUIDE_INSET));
    const sh = Math.round(viewH * (1 - 2 * GUIDE_INSET));
    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    canvas.getContext("2d")!.drawImage(video, Math.round((vw - sw) / 2), Math.round((vh - sh) / 2), sw, sh, 0, 0, sw, sh);
    setStream(null);
    loadPrepared(prepareHandwriting(canvas, sw, sh));
  }

  async function applyNote() {
    if (!ink || ink === "none") return;
    onUse(await saveArrangedInk(ink, view));
  }

  const isPreset = PENS.some((p) => p.hex === pen);

  return (
    <div className="hw-overlay" hidden={!open} role="dialog" aria-modal="true" aria-label="Write it by hand">
      <div className="hw-panel">
        <div className="hw-header">
          <button type="button" className="btn btn-link btn-sm back-link" onClick={close}>
            Cancel
          </button>
          <span>Handwritten note</span>
          <button type="button" className="btn btn-link btn-sm back-link fw-semibold" onClick={applyNote} disabled={!ink || ink === "none" || !!stream}>
            Use it
          </button>
        </div>

        {stream ? (
          <>
            <div className="viewfinder" style={{ aspectRatio: CARD_RATIO }}>
              <video ref={videoRef} autoPlay playsInline muted />
              <div className="guide" style={{ inset: `${GUIDE_INSET * 100}%` }} aria-hidden="true" />
            </div>
            <div className="lab-actions">
              <button type="button" className="btn btn-secondary" onClick={capture}>
                <i className="bi bi-camera" /> Take picture
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => startCamera(facing === "user" ? "environment" : "user")}>
                <i className="bi bi-arrow-repeat" /> Flip
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => setStream(null)}>
                Back
              </button>
            </div>
          </>
        ) : (
          <>
            {!prepared && (
              <p className="hw-intro">
                Write your note on plain paper with a dark pen, then take a picture of it in good light. We&apos;ll turn the
                paper white and make your writing look like ink on the card.
              </p>
            )}
            <div className="lab-actions">
              <button type="button" className={`btn ${prepared ? "btn-outline-secondary" : "btn-secondary"}`} onClick={() => startCamera()}>
                <i className="bi bi-camera-video" /> {prepared ? "Retake" : "Use camera"}
              </button>
              <label className="btn btn-outline-secondary">
                <i className="bi bi-upload" /> Upload a photo
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) openPhoto(file);
                    e.target.value = ""; // allow choosing the same file again
                  }}
                />
              </label>
            </div>
          </>
        )}
        {busy && <p className="text-muted small">Reading the photo…</p>}
        {error && <p className="text-danger small">{error}</p>}

        {prepared && !stream && (
          <>
            {ink === "none" ? (
              <div className="lab-card">
                <p className="text-muted small">No writing found. Slide the ink strength to the right.</p>
              </div>
            ) : ink ? (
              <InkArranger src={ink} view={view} onChange={setView} />
            ) : (
              <div className="lab-card" />
            )}

            <div className="arrange-controls">
              <span className="small">Pen color</span>
              <div className="ink-row" role="group" aria-label="Pen color">
                {PENS.map((p) => (
                  <button
                    key={p.hex}
                    type="button"
                    className={`btn btn-sm rounded-pill chip ${pen === p.hex ? "btn-secondary" : "btn-outline-secondary"}`}
                    onClick={() => setPen(p.hex)}
                  >
                    <span className="swatch" style={{ background: p.hex }} /> {p.label}
                  </button>
                ))}
                <label className={`btn btn-sm rounded-pill chip custom-pen ${!isPreset ? "btn-secondary" : "btn-outline-secondary"}`}>
                  <span className="swatch rainbow" style={!isPreset ? { background: pen } : undefined} /> Custom
                  <input type="color" value={pen} onChange={(e) => setPen(e.target.value)} aria-label="Choose any pen color" />
                </label>
              </div>

              <label className="small mt-2" htmlFor="sensitivity">
                Ink strength {sensitivity}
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
              <div className="form-check">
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

            <button type="button" className="btn btn-secondary w-100 mt-3" onClick={applyNote} disabled={!ink || ink === "none"}>
              Use this note
            </button>
          </>
        )}
      </div>
    </div>
  );
}
