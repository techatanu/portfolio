import type { CSSProperties } from "react";
import { cardArt } from "@content/data";

/* Small looping illustrations. All decorative: the facts are in the card text. */

const i = (n: number, extra?: Record<string, string | number>) => ({ "--i": n, ...extra }) as CSSProperties;

/** Audio waveform, then a label that flips between three of the cry states. */
export function CryArt() {
  const heights = [30, 62, 44, 88, 56, 100, 70, 40, 82, 50, 92, 60, 34, 72, 46, 26];
  return (
    <div className="art-cry" aria-hidden="true">
      <div className="wave">
        {heights.map((h, n) => (
          <span key={n} style={i(n, { height: `${h}%` })} />
        ))}
      </div>
      <div className="cry-label">
        {cardArt.cryLabels.map((label, n) => (
          <span key={label} style={i(n)}>
            {label}?
          </span>
        ))}
      </div>
    </div>
  );
}

/** Beating plus sign with a pulse line. */
export function PulseArt() {
  return (
    <svg className="art-pulse" viewBox="0 0 220 90" aria-hidden="true">
      <path className="plus" d="M31 14h26v18h18v26H57v18H31V58H13V32h18z" />
      <path className="beat" pathLength={1} d="M92 46h26l9-24 14 46 11-30 6 8h50" />
    </svg>
  );
}

/** Split-flap airport board. */
export function FlightArt() {
  const { heading, states, ece } = cardArt.board;
  const width = Math.max(...states.map((s) => s.length));
  return (
    <div className="art-board" aria-hidden="true">
      <p>{heading}</p>
      <div className="flaps">
        {Array.from({ length: width }, (_, n) => (
          <span key={n} className="flap" style={i(n)}>
            <b>{states[0][n] ?? " "}</b>
            <b>{states[1][n] ?? " "}</b>
          </span>
        ))}
      </div>
      <p className="ece">{ece}</p>
    </div>
  );
}

/** Bars that rise through the day. No axis and no values: it is a picture, not the data. */
export function RushArt() {
  const bars = [22, 30, 46, 58, 66, 78, 92, 100, 84, 62, 44, 28];
  return (
    <div className="art-rush" aria-hidden="true">
      {bars.map((h, n) => (
        <span key={n} style={i(n, { height: `${h}%` })} />
      ))}
    </div>
  );
}

/** Fallback art for any project added later. */
export function DefaultArt() {
  return (
    <svg className="art-default" viewBox="0 0 220 90" aria-hidden="true">
      <circle cx="42" cy="45" r="28" />
      <rect x="88" y="18" width="52" height="52" />
      <path d="M182 15l30 60h-60z" />
    </svg>
  );
}
