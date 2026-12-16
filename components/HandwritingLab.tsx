"use client";
// Test page for the handwriting idea: photograph a note on paper (live camera,
// or upload a photo) and see it cleaned up into pen strokes on a card.
// Nothing leaves the browser.

import { useEffect, useRef, useState } from "react";
import { prepareHandwriting, renderHandwriting, samplePhoto, saveArrangedInk, type InkView, type Prepared } from "@/lib/handwriting";
import InkArranger, { DEFAULT_VIEW } from "./InkArranger";

const INKS: { id: string; label: string; rgb: [number, number, number] }[] = [
  { id: "black", label: "Black", rgb: [24, 24, 28] },
  { id: "navy", label: "Navy", rgb: [24, 40, 96] },
  { id: "blue", label: "Blue", rgb: [30, 76, 186] },
];

type Result = { url: string; width: number; height: number } | "none";

// The camera view and the picture it takes have the card's shape (4:5, portrait),
// so the note fills the card's writing space the way it was framed.
const CARD_RATIO = 4 / 5; // width ÷ height, as in .flip > .back in globals.css
// The dashed guide sits this far in from each edge; the picture is cropped to it,
// which leaves most of the room behind the paper out.
const GUIDE_INSET = 0.06;

export default function HandwritingLab() {
  const [original, setOriginal] = useState<string | null>(null);
  const [prepared, setPrepared] = useState<Prepared | null>(null);
  const [view, setView] = useState<InkView>(DEFAULT_VIEW);
  const [sensitivity, setSensitivity] = useState(55);
  const [ink, setInk] = useState(INKS[1].id);
  const [removeEdgeMarks, setRemoveEdgeMarks] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timing, setTiming] = useState<number | null>(null);

  // Live camera. "environment" is a phone's back camera; "user" is the front
  // one, and a laptop's webcam whichever is asked for.
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [facing, setFacing] = useState<"environment" | "user">("environment");
  const videoRef = useRef<HTMLVideoElement>(null);

  // Show the stream in the <video> once it is on the page.
  useEffect(() => {
    if (videoRef.current && stream) videoRef.current.srcObject = stream;
  }, [stream]);

  // Turn the camera off when leaving the page.
  useEffect(() => () => stream?.getTracks().forEach((t) => t.stop()), [stream]);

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
      setView(DEFAULT_VIEW);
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

  function stopCamera() {
    stream?.getTracks().forEach((t) => t.stop());
    setStream(null);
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
    const sx = Math.round((vw - sw) / 2);
    const sy = Math.round((vh - sh) / 2);
    const canvas = document.createElement("canvas");
    canvas.width = sw;
    canvas.height = sh;
    canvas.getContext("2d")!.drawImage(video, sx, sy, sw, sh, 0, 0, sw, sh);
    stopCamera();
    setOriginal(canvas.toDataURL("image/jpeg", 0.9));
    setPrepared(prepareHandwriting(canvas, sw, sh));
    setView(DEFAULT_VIEW);
  }

  function openSample() {
    setError(null);
    const canvas = samplePhoto();
    setOriginal(canvas.toDataURL("image/jpeg", 0.85));
    setPrepared(prepareHandwriting(canvas, canvas.width, canvas.height));
    setView(DEFAULT_VIEW);
  }

  // Save the card's writing side as it's arranged, as a transparent PNG.
  async function saveImage() {
    if (!result || result === "none") return;
    const a = document.createElement("a");
    a.href = await saveArrangedInk(result.url, view);
    a.download = "handwriting.png";
    a.click();
  }

  return (
    <main className="lab">
      <h1>Handwriting test</h1>
      <p className="lead-text">
        Write a short note on plain paper, then hold it up to the camera (or upload a photo). Fill the dashed box with the
        paper, in good light. This page is private and nothing leaves your device.
      </p>

      {stream ? (
        <div className="lab-camera">
          <div className="viewfinder" style={{ aspectRatio: CARD_RATIO }}>
            <video ref={videoRef} autoPlay playsInline muted />
            <div className="guide" style={{ inset: `${GUIDE_INSET * 100}%` }} aria-hidden="true" />
          </div>
          <div className="lab-actions">
            <button type="button" className="btn btn-secondary" onClick={capture}>
              <i className="bi bi-camera" /> Take picture
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={() => startCamera(facing === "user" ? "environment" : "user")}>
              <i className="bi bi-arrow-repeat" /> Switch camera
            </button>
            <button type="button" className="btn btn-outline-secondary" onClick={stopCamera}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
      <div className="lab-actions">
        <button type="button" className="btn btn-secondary" onClick={() => startCamera()}>
          <i className="bi bi-camera-video" /> Use camera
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
        <button type="button" className="btn btn-outline-secondary" onClick={openSample}>
          Try a sample photo
        </button>
      </div>
      )}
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
              {result === "none" ? (
                <div className="lab-card">
                  <p className="text-muted small">No writing found. Slide the ink strength to the right.</p>
                </div>
              ) : result ? (
                <InkArranger src={result.url} view={view} onChange={setView} />
              ) : (
                <div className="lab-card" />
              )}
            </figure>
          </div>

          {result && result !== "none" && (
            <p className="text-muted small">
              {result.width} × {result.height} pixels · cleaned up in {timing} ms ·{" "}
              <button type="button" className="btn btn-link btn-sm p-0 align-baseline text-muted" onClick={saveImage}>
                Save image
              </button>
            </p>
          )}
        </>
      )}
    </main>
  );
}
