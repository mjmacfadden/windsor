"use client";
// The admin dashboard's daily graph: cards made, shared and read, and readers
// (a device's first opening of a card), one line each.
// Hover (or tap) a day to read its numbers; "Table" shows the same data as rows.
import { useState } from "react";

export type Day = { day: string; made: number; shared: number; read: number; reader: number };

const SERIES = [
  { key: "made", label: "Made", color: "var(--series-1)" },
  { key: "shared", label: "Shared", color: "var(--series-2)" },
  { key: "read", label: "Read", color: "var(--series-3)" },
  { key: "reader", label: "Readers", color: "var(--series-4)" },
] as const;

const W = 640;
const H = 240;
const PAD = { top: 12, right: 64, bottom: 26, left: 34 };

// A whole-number gridline step (1, 2, 5, 10, 20…) so four steps reach past `n`.
function niceStep(n: number): number {
  const raw = Math.max(1, n / 4);
  const p = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 5, 10].map((m) => m * p).find((v) => v >= raw)!;
}

const shortDate = (d: string) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

export default function DailyChart({ days }: { days: Day[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);

  const tick = niceStep(Math.max(1, ...days.flatMap((d) => [d.made, d.shared, d.read, d.reader])));
  const max = tick * 4;
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (days.length < 2 ? plotW / 2 : (i / (days.length - 1)) * plotW);
  const y = (v: number) => PAD.top + plotH - (v / max) * plotH;
  const ticks = [0, tick, tick * 2, tick * 3, max];
  const step = days.length > 1 ? plotW / (days.length - 1) : plotW;

  // End labels, nudged apart when lines finish close together.
  const last = days.length - 1;
  const ends = SERIES.map((s) => ({ ...s, y: y(days[last]?.[s.key] ?? 0) })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 14) ends[i].y = ends[i - 1].y + 14;
  // If that pushed the lowest label below the baseline, lift them all back up.
  const overflow = ends[ends.length - 1].y - (PAD.top + plotH);
  if (overflow > 0) for (const e of ends) e.y -= overflow;

  const h = hover !== null ? days[hover] : null;

  return (
    <div className="viz-root">
      <div className="viz-head">
        <div className="viz-legend" aria-hidden="true">
          {SERIES.map((s) => (
            <span key={s.key}>
              <i style={{ background: s.color }} /> {s.label}
            </span>
          ))}
        </div>
        <button type="button" className="btn btn-sm btn-link px-0" onClick={() => setTable((t) => !t)}>
          {table ? "Graph" : "Table"}
        </button>
      </div>

      {table ? (
        <div className="viz-table">
          <table className="table table-sm small mb-0">
            <thead>
              <tr>
                <th>Day</th>
                {SERIES.map((s) => (
                  <th key={s.key} className="text-end">{s.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map((d) => (
                <tr key={d.day}>
                  <td>{shortDate(d.day)}</td>
                  {SERIES.map((s) => (
                    <td key={s.key} className="text-end">{d[s.key]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="viz-plot">
          <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Cards made, shared and read, and readers, per day" onMouseLeave={() => setHover(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="viz-grid" />
                <text x={PAD.left - 6} y={y(t)} className="viz-axis" textAnchor="end" dominantBaseline="middle">
                  {t}
                </text>
              </g>
            ))}
            {days.map((d, i) =>
              i === 0 || i === last || (i % 7 === 0 && last - i > 3) ? (
                <text key={d.day} x={x(i)} y={H - 6} className="viz-axis" textAnchor={i === 0 ? "start" : i === last ? "end" : "middle"}>
                  {shortDate(d.day)}
                </text>
              ) : null,
            )}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={PAD.top} y2={PAD.top + plotH} className="viz-crosshair" />}
            {SERIES.map((s) => (
              <polyline
                key={s.key}
                points={days.map((d, i) => `${x(i)},${y(d[s.key])}`).join(" ")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}
            {hover !== null &&
              SERIES.map((s) => (
                <circle key={s.key} cx={x(hover)} cy={y(days[hover][s.key])} r={4} fill={s.color} className="viz-dot" />
              ))}
            {ends.map((s) => (
              <text key={s.key} x={W - PAD.right + 8} y={s.y} className="viz-end" dominantBaseline="middle">
                {s.label}
              </text>
            ))}
            {/* Hover targets: one full-height column per day, wider than the line. */}
            {days.map((d, i) => (
              <rect
                key={d.day}
                x={x(i) - step / 2}
                y={PAD.top}
                width={step}
                height={plotH}
                fill="transparent"
                onMouseEnter={() => setHover(i)}
                onClick={() => setHover(i)}
              />
            ))}
          </svg>
          {h && (
            <div
              className="viz-tip"
              style={{ left: `${(x(hover!) / W) * 100}%`, transform: `translateX(${hover! > days.length / 2 ? "-105%" : "5%"})` }}
            >
              <strong>{shortDate(h.day)}</strong>
              {SERIES.map((s) => (
                <span key={s.key}>
                  <i style={{ background: s.color }} /> {s.label} <b>{h[s.key]}</b>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
