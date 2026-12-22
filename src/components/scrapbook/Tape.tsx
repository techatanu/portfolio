import type { CSSProperties } from "react";

/** Full-width tilted marquee. Two identical halves make the loop seamless; the motion loop moves them. */
export function Tape({
  items,
  tone,
  reverse = false,
}: {
  items: string[];
  tone: "a1" | "a2" | "a3";
  reverse?: boolean;
}) {
  // Enough repeats for one half to be wider than a very wide screen.
  const repeats = Math.ceil(200 / items.join(" ✶ ").length);
  const run = Array.from({ length: repeats }, () => items).flat();
  return (
    <div className="tape" data-tone={tone} style={{ "--tilt": reverse ? "1.6deg" : "-1.8deg" } as CSSProperties}>
      <p className="sr-only">{items.join(", ")}</p>
      <div className="tape-track" aria-hidden="true" data-tape={reverse ? "1" : "-1"}>
        {[0, 1].map((half) => (
          <div key={half} className="tape-half">
            {run.map((item, i) => (
              <span key={i}>
                {item} <i>✶</i>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
