"use client";
// Lets you place the cleaned-up handwriting on the card: drag to move, pinch or
// scroll to zoom, twist with two fingers to rotate, or use the sliders below.
//
// The position is kept in card widths (x, y) so it looks the same at any card
// size, and saveArrangedInk() in lib/handwriting.ts draws the same thing into a
// card-sized image.

import { useEffect, useRef } from "react";
import { INK_AREA, type InkView } from "@/lib/handwriting";

export const DEFAULT_VIEW: InkView = { x: 0, y: 0, scale: 1, rotate: 0 };
const MIN_SCALE = 0.3;
const MAX_SCALE = 4;

const clampScale = (s: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
// Keep angles between -180 and 180 so the slider can follow.
const wrapAngle = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

type Props = { src: string; view: InkView; onChange: (view: InkView) => void };

export default function InkArranger({ src, view, onChange }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  // Fingers or mouse currently down, and the view when the gesture began.
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ view: InkView; mid: { x: number; y: number }; dist: number; angle: number } | null>(null);
  // Latest values for the wheel listener, which is attached once.
  const latest = useRef({ view, onChange });
  useEffect(() => {
    latest.current = { view, onChange };
  });

  function beginGesture() {
    const pts = [...pointers.current.values()];
    if (pts.length === 0) {
      start.current = null;
      return;
    }
    const [a, b = a] = pts;
    start.current = {
      view,
      mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
      dist: Math.hypot(b.x - a.x, b.y - a.y),
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    try {
      e.currentTarget.setPointerCapture(e.pointerId); // keep following a finger that slides off the card
    } catch {
      // Some browsers refuse; the gesture still works while over the card.
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    beginGesture();
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!pointers.current.has(e.pointerId) || !start.current || !cardRef.current) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const width = cardRef.current.getBoundingClientRect().width;
    const pts = [...pointers.current.values()];
    const [a, b = a] = pts;
    const s = start.current;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const next: InkView = {
      ...s.view,
      x: s.view.x + (mid.x - s.mid.x) / width,
      y: s.view.y + (mid.y - s.mid.y) / width,
    };
    if (pts.length >= 2 && s.dist > 0) {
      next.scale = clampScale((s.view.scale * Math.hypot(b.x - a.x, b.y - a.y)) / s.dist);
      next.rotate = wrapAngle(s.view.rotate + ((Math.atan2(b.y - a.y, b.x - a.x) - s.angle) * 180) / Math.PI);
    }
    onChange(next);
  }

  function onPointerUp(e: React.PointerEvent) {
    pointers.current.delete(e.pointerId);
    beginGesture(); // carry on with the fingers still down
  }

  // Scroll wheel or trackpad pinch zooms. Attached by hand because React's
  // wheel listener can't stop the page from scrolling.
  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const { view, onChange } = latest.current;
      const step = e.ctrlKey ? 0.01 : 0.0015; // trackpad pinches arrive as ctrl+wheel in small steps
      onChange({ ...view, scale: clampScale(view.scale * Math.exp(-e.deltaY * step)) });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const inset = `${((1 - INK_AREA) / 2) * 100}%`;

  return (
    <>
      <div
        ref={cardRef}
        className="lab-card arrange"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="ink-layer"
          style={{
            inset,
            transform: `translate(calc(${view.x} * 100cqw), calc(${view.y} * 100cqw)) rotate(${view.rotate}deg) scale(${view.scale})`,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="Your handwriting, cleaned up" draggable={false} />
        </div>
      </div>
      <p className="hint text-center">Drag to move · pinch or scroll to zoom · twist with two fingers to rotate</p>

      <div className="arrange-controls">
        <label className="small" htmlFor="zoom">
          Zoom {Math.round(view.scale * 100)}%
        </label>
        <input
          id="zoom"
          type="range"
          className="form-range"
          min={MIN_SCALE * 100}
          max={MAX_SCALE * 100}
          step={1}
          value={Math.round(view.scale * 100)}
          onChange={(e) => onChange({ ...view, scale: Number(e.target.value) / 100 })}
        />
        <label className="small" htmlFor="rotate">
          Rotate {Math.round(view.rotate)}°
        </label>
        <input
          id="rotate"
          type="range"
          className="form-range"
          min={-180}
          max={180}
          step={1}
          value={Math.round(view.rotate)}
          onChange={(e) => onChange({ ...view, rotate: Number(e.target.value) })}
        />
        <div className="d-flex gap-2 justify-content-center mt-1">
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange({ ...view, rotate: wrapAngle(view.rotate - 90) })}>
            <i className="bi bi-arrow-counterclockwise" /> 90°
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange({ ...view, rotate: wrapAngle(view.rotate + 90) })}>
            <i className="bi bi-arrow-clockwise" /> 90°
          </button>
          <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => onChange(DEFAULT_VIEW)}>
            Reset
          </button>
        </div>
      </div>
    </>
  );
}
