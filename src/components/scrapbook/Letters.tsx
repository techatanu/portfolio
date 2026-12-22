import type { CSSProperties } from "react";

/** Text split into animatable letters. Assistive tech reads the one intact copy. */
export function Letters({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="letters">
        {[...text].map((c, i) => (
          <span key={i} className="letter" style={{ "--i": i } as CSSProperties}>
            {c === " " ? "\u00a0" : c}
          </span>
        ))}
      </span>
    </>
  );
}

/** Huge section title with its small handwritten-style aside. */
export function SectionTitle({ id, title, aside }: { id: string; title: string; aside?: string }) {
  return (
    <div className="title-row">
      <h2 id={id} className="title" data-reveal="">
        <Letters text={title} />
      </h2>
      {aside ? <p className="aside">{aside}</p> : null}
    </div>
  );
}
