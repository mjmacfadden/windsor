"use client";
// One filter as a dropdown button: "Occasion ▾" opens a short list of choices,
// each with how many cards it would show. Once something is picked the button
// shows it ("Birthday ✕") and the ✕ clears it. On phones the list slides up
// from the bottom of the screen instead of hanging under the button.

import { useEffect, useRef, useState } from "react";

export type FilterOption = {
  id: string;
  label: string;
  count: number;
  // Shown a step in, under the option before it (Christmas under Holidays).
  indent?: boolean;
};

type Props = {
  name: string; // "Occasion", shown when nothing is picked
  options: FilterOption[];
  value: string | null;
  valueLabel?: string; // what the button says when picked; defaults to the option's label
  onChange: (id: string | null) => void;
};

export default function FilterMenu({ name, options, value, valueLabel, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  // Close on a click outside the menu, or on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const picked = options.find((o) => o.id === value);
  const pick = (id: string | null) => {
    onChange(id);
    setOpen(false);
  };

  return (
    <div className="filter-menu" ref={box}>
      <div className={`filter-btn ${picked ? "active" : ""}`}>
        <button type="button" className="filter-open" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {picked ? (valueLabel ?? picked.label) : name}
          {!picked && <i className="bi bi-chevron-down" aria-hidden="true" />}
        </button>
        {picked && (
          <button type="button" className="filter-clear" aria-label={`Clear ${name.toLowerCase()}`} onClick={() => pick(null)}>
            <i className="bi bi-x" aria-hidden="true" />
          </button>
        )}
      </div>
      {open && (
        <>
          <div className="filter-backdrop" onClick={() => setOpen(false)} />
          <div className="filter-list" role="listbox" aria-label={name}>
            <p className="filter-list-title">{name}</p>
            <button type="button" role="option" aria-selected={!value} className="filter-item" onClick={() => pick(null)}>
              <span>Any</span>
              {!value && <i className="bi bi-check2" aria-hidden="true" />}
            </button>
            {options.map((o) => (
              <button
                key={o.id}
                type="button"
                role="option"
                aria-selected={o.id === value}
                className={`filter-item ${o.indent ? "indent" : ""}`}
                disabled={o.count === 0 && o.id !== value}
                onClick={() => pick(o.id)}
              >
                <span>{o.label}</span>
                {o.id === value ? <i className="bi bi-check2" aria-hidden="true" /> : <span className="filter-count">{o.count}</span>}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
